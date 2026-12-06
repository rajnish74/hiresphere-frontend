import React, { useMemo, useState } from "react";
import {
  Upload,
  FileText,
  ScanSearch,
  ShieldCheck,
  Loader2,
  Briefcase,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import {
  CustomDropdown,
  type DropdownOption,
} from "@/components/ui/CustomDropdown";
import { resumeAtsService } from "@/services/resumeAtsService";
import { getErrorMessage } from "@/lib/errors";
import { PdfScanResultCard } from "./PdfScanResultCard";
import type { TargetJobRef } from "../types";
import type { ResumeAtsScanResponse } from "@/types/resumeAts";

interface Props {
  jobs: TargetJobRef[];
}

export const PdfAtsScannerPanel: React.FC<Props> = ({ jobs }) => {
  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<ResumeAtsScanResponse | null>(null);

  const jobOptions: DropdownOption[] = useMemo(
    () => [
      {
        value: "",
        label: "General ATS Quality Check",
        sublabel: "Evaluate structure, impact & readability",
      },
      ...jobs.map((j) => ({
        value: String(j.id),
        label: j.title,
        sublabel: j.companyName,
        badge: `${j.skills.length} skills`,
      })),
    ],
    [jobs],
  );

  const runScan = async (mode: "profile" | "upload") => {
    if (!consent) {
      toast.warning("Please check the privacy consent box first.");
      return;
    }
    if (mode === "upload" && !file) {
      toast.warning("Please choose a PDF file to scan.");
      return;
    }

    setIsScanning(true);
    const targetId = selectedJobId ? Number(selectedJobId) : null;
    try {
      const data =
        mode === "profile"
          ? await resumeAtsService.scanProfile(targetId, true)
          : await resumeAtsService.scanUpload(file as File, targetId, true);
      setResult(data);
      toast.success(`ATS Scan Complete — Score: ${data.atsScore}/100`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not scan resume PDF."));
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Controls */}
      <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-5 space-y-5 shadow-2xs">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Scan Uploaded PDF Resume
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Get a real ATS score plus Gemini AI critique on what&apos;s working
            and what to fix.
          </p>
        </div>

        {/* Target Job Dropdown */}
        <div className="space-y-1.5">
          <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
            <Briefcase className="w-3.5 h-3.5 text-primary-600" />
            Target a HireSphere Job (optional)
          </label>
          <CustomDropdown
            value={selectedJobId}
            onChange={setSelectedJobId}
            options={jobOptions}
            size="sm"
            buttonClassName="w-full h-10 px-3"
          />
        </div>

        {/* Upload Any PDF */}
        <label className="block rounded-2xl border-2 border-dashed border-slate-200 hover:border-primary-400 bg-slate-50/60 p-5 text-center cursor-pointer transition-colors">
          <input
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => {
              const picked = e.target.files?.[0] ?? null;
              setFile(picked);
            }}
          />
          <Upload className="w-6 h-6 mx-auto text-primary-600 mb-2" />
          <p className="text-xs font-bold text-slate-800">
            {file ? file.name : "Click to upload any PDF resume"}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            PDF only · Max 5 MB · Not saved to your profile
          </p>
        </label>

        {/* Privacy Consent */}
        <label className="flex items-start gap-2.5 rounded-xl bg-emerald-50/50 border border-emerald-200/70 p-3 cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
          />
          <span className="text-[11px] text-slate-700 leading-relaxed">
            <span className="font-semibold text-emerald-800 inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Privacy
              first:
            </span>{" "}
            Emails, phone numbers, and personal links are automatically stripped
            before AI reviews your resume text.
          </span>
        </label>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <Button
            size="sm"
            onClick={() => runScan("upload")}
            disabled={isScanning}
            className="w-full h-10 rounded-xl text-xs font-semibold cursor-pointer"
          >
            {isScanning ? (
              <>
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                Scanning PDF with AI...
              </>
            ) : (
              <>
                <ScanSearch className="w-4 h-4 mr-1.5" />
                Scan Uploaded PDF
              </>
            )}
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => runScan("profile")}
            disabled={isScanning}
            className="w-full h-10 rounded-xl text-xs font-semibold cursor-pointer"
          >
            <FileText className="w-4 h-4 mr-1.5" />
            Scan My Saved Profile Resume
          </Button>
        </div>
      </div>

      {/* Right Result / Live Laser Scan Canvas */}
      <div className="lg:col-span-7">
        {isScanning ? (
          <div className="relative rounded-2xl border border-emerald-200 bg-white p-8 min-h-[420px] overflow-hidden shadow-sm">
            <div className="space-y-4 opacity-40">
              <div className="h-6 w-48 rounded-lg bg-slate-200" />
              <div className="h-3 w-72 rounded bg-slate-200" />
              <div className="h-px bg-slate-200 my-4" />
              <div className="space-y-2">
                <div className="h-3 w-full rounded bg-slate-200" />
                <div className="h-3 w-11/12 rounded bg-slate-200" />
                <div className="h-3 w-4/5 rounded bg-slate-200" />
              </div>
              <div className="space-y-2 pt-4">
                <div className="h-4 w-36 rounded bg-slate-200" />
                <div className="h-3 w-full rounded bg-slate-200" />
                <div className="h-3 w-5/6 rounded bg-slate-200" />
              </div>
            </div>

            <div className="ats-scan-beam absolute inset-x-0 h-28 bg-gradient-to-b from-emerald-500/0 via-emerald-400/25 to-emerald-500/0">
              <div className="absolute top-1/2 inset-x-0 h-[2px] bg-emerald-500 shadow-[0_0_14px_3px_rgba(16,185,129,0.75)]" />
            </div>

            <div className="absolute inset-0 flex items-center justify-center">
              <div className="rounded-full bg-slate-900/90 px-4 py-2 text-xs font-semibold text-emerald-300 shadow-lg">
                ● Extracting PDF text, redacting PII & running AI ATS
                critique...
              </div>
            </div>
          </div>
        ) : result ? (
          <PdfScanResultCard result={result} />
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center space-y-2">
            <ScanSearch className="w-8 h-8 mx-auto text-slate-300" />
            <p className="text-sm font-bold text-slate-800">
              Ready to scan your PDF resume
            </p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Upload any PDF or scan your saved HireSphere profile resume to get
              an instant ATS score, keyword gaps, and AI rewrite suggestions.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
