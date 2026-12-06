import React, { useEffect, useMemo, useState } from "react";
import { Download, Loader2, FileText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { candidateService } from "@/services/candidateService";
import { jobService } from "@/services/jobService";
import { evaluateAtsScore } from "./utils/atsScorer";
import { AtsScorePanel } from "./components/AtsScorePanel";
import { ResumeEditorPanel } from "./components/ResumeEditorPanel";
import { ResumePreviewSheet } from "./components/ResumePreviewSheet";
import { PdfAtsScannerPanel } from "./components/PdfAtsScannerPanel";
import {
  mapProfileToResumeData,
  type ResumeData,
  type ResumeTemplateId,
  type TargetJobRef,
} from "./types";

const TEMPLATES: Array<{ id: ResumeTemplateId; label: string }> = [
  { id: "classic", label: "Classic Tech" },
  { id: "modern", label: "Modern Clean" },
  { id: "compact", label: "Compact 1-Page" },
];

const SCAN_STEPS = [
  "Parsing resume sections & structure...",
  "Checking action verbs & quantified metrics...",
  "Matching keywords against ATS criteria...",
];

export const ResumeBuilderPage: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<ResumeData>(() =>
    mapProfileToResumeData(null, user),
  );
  const [template, setTemplate] = useState<ResumeTemplateId>("classic");
  const [jobs, setJobs] = useState<TargetJobRef[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStepIndex, setScanStepIndex] = useState(0);
  const [studioMode, setStudioMode] = useState<"build" | "scan">("build");

  useEffect(() => {
    let active = true;
    const loadInitial = async () => {
      try {
        const [profileRes, jobsRes] = await Promise.all([
          candidateService.getProfile().catch(() => null),
          jobService.searchJobs({ size: 25 }).catch(() => null),
        ]);
        if (!active) return;

        setData(mapProfileToResumeData(profileRes?.data, user));

        const jobItems = jobsRes?.data?.content ?? [];
        setJobs(
          jobItems.map((j) => ({
            id: j.id,
            title: j.title,
            companyName: j.companyName,
            skills: j.skills ?? [],
          })),
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };
    loadInitial();
    return () => {
      active = false;
    };
  }, [user]);

  const targetJob = useMemo(
    () => jobs.find((j) => j.id === selectedJobId) ?? null,
    [jobs, selectedJobId],
  );

  const atsResult = useMemo(
    () => evaluateAtsScore(data, targetJob),
    [data, targetJob],
  );

  const handleRunScan = () => {
    if (isScanning) return;
    setIsScanning(true);
    setScanStepIndex(0);
    window.setTimeout(() => setScanStepIndex(1), 450);
    window.setTimeout(() => setScanStepIndex(2), 900);
    window.setTimeout(() => {
      setIsScanning(false);
      toast.success(`ATS Scan Complete — Score: ${atsResult.overallScore}/100`);
    }, 1350);
  };

  const handleAddMissingSkill = (skill: string) => {
    if (data.skills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      return;
    }
    setData((prev) => ({ ...prev, skills: [...prev.skills, skill] }));
    toast.success(`Added "${skill}" to resume skills`);
  };

  const handleDownloadPdf = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24 text-xs text-slate-400 gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-primary-600" />
        Loading your HireSphere profile into Resume Studio...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12">
      {/* Studio Toolbar (hidden during PDF print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-600 text-white flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">
              ATS Resume Studio
            </h1>
            <p className="text-xs text-slate-500">
              Auto-filled from your profile · Edit live · Tailor to any job
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setStudioMode("build")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                studioMode === "build"
                  ? "bg-slate-900 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Build Resume
            </button>
            <button
              type="button"
              onClick={() => setStudioMode("scan")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                studioMode === "scan"
                  ? "bg-slate-900 text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Scan PDF (AI Critic)
            </button>
          </div>

          {studioMode === "build" && (
            <>
              <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTemplate(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      template === t.id
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <Button
                size="sm"
                onClick={handleDownloadPdf}
                className="h-9 rounded-xl px-4 text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Download ATS PDF
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Studio Content */}
      {studioMode === "scan" ? (
        <PdfAtsScannerPanel jobs={jobs} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="no-print lg:col-span-5 space-y-5">
            <AtsScorePanel
              result={atsResult}
              jobs={jobs}
              selectedJobId={selectedJobId}
              onSelectJob={(id) => {
                setSelectedJobId(id);
                if (id !== null) handleRunScan();
              }}
              onAddMissingSkill={handleAddMissingSkill}
              isScanning={isScanning}
              onRunScan={handleRunScan}
            />
            <ResumeEditorPanel data={data} onChange={setData} />
          </div>

          <div className="lg:col-span-7 lg:sticky lg:top-20">
            <ResumePreviewSheet
              data={data}
              template={template}
              isScanning={isScanning}
              scanStepLabel={SCAN_STEPS[scanStepIndex]}
            />
          </div>
        </div>
      )}
    </div>
  );
};
