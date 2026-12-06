import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { recruiterService } from "@/services/recruiterService";
import { BlindModeProvider } from "@/features/recruiter/context/BlindModeContext";
import { ScreeningTestBuilderModal } from "@/features/screening/components/ScreeningTestBuilderModal";
import { KanbanColumn } from "../components/pipeline/KanbanColumn";
import { MoveStageModal } from "../components/pipeline/MoveStageModal";
import { CandidateDetailDrawer } from "../components/pipeline/CandidateDetailDrawer";
import { PipelineHeaderToolbar } from "../components/pipeline/PipelineHeaderToolbar";
import { PipelineListView } from "../components/pipeline/PipelineListView";
import type {
  JobResponse,
  ApplicationStatus,
  RecruiterApplicationSummary,
} from "../types";

const COLUMNS: Array<{
  status: ApplicationStatus;
  title: string;
  badgeColor: string;
}> = [
  { status: "APPLIED", title: "New Applied", badgeColor: "bg-primary-500" },
  { status: "SHORTLISTED", title: "Shortlisted", badgeColor: "bg-amber-500" },
  { status: "INTERVIEW", title: "Interviewing", badgeColor: "bg-violet-500" },
  { status: "OFFER", title: "Offer Extended", badgeColor: "bg-emerald-500" },
  { status: "HIRED", title: "Hired", badgeColor: "bg-teal-600" },
  {
    status: "REJECTED",
    title: "Declined / Archived",
    badgeColor: "bg-rose-500",
  },
];

export const CandidatePipelinePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const boardRef = useRef<HTMLDivElement>(null);

  const [job, setJob] = useState<JobResponse | null>(null);
  const [applications, setApplications] = useState<
    RecruiterApplicationSummary[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"BOARD" | "LIST">("BOARD");
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [oaModalOpen, setOaModalOpen] = useState(false);

  const [selectedCandidateId, setSelectedCandidateId] = useState<number | null>(
    null,
  );
  const [movingApplication, setMovingApplication] =
    useState<RecruiterApplicationSummary | null>(null);

  const loadPipelineData = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const [jobRes, appsRes] = await Promise.all([
        recruiterService.getJobDetail(id),
        recruiterService.getJobApplications(id, undefined, 0, 200),
      ]);
      if (jobRes?.data) setJob(jobRes.data);
      if (appsRes?.data?.content) setApplications(appsRes.data.content);
    } catch {
      toast.error("Failed to load candidate pipeline");
      navigate("/recruiter/jobs");
    } finally {
      setIsLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadPipelineData();
  }, [loadPipelineData]);

  // Realtime refresh when an SSE notification arrives
  useEffect(() => {
    const onRealtime = () => void loadPipelineData();

    window.addEventListener("hiresphere:realtime-sync", onRealtime);
    return () =>
      window.removeEventListener("hiresphere:realtime-sync", onRealtime);
  }, [loadPipelineData]);

  const filteredApps = applications.filter((app) => {
    const name = app.candidateName || app.applicantName || "";
    const headline = app.candidateHeadline || app.applicantEmail || "";
    const q = searchTerm.toLowerCase();
    return name.toLowerCase().includes(q) || headline.toLowerCase().includes(q);
  });

  const handleDownloadResume = async (
    e: React.MouseEvent,
    app: RecruiterApplicationSummary,
  ) => {
    e.stopPropagation();
    setDownloadingId(app.id);
    try {
      const blob = await recruiterService.downloadCandidateResume(app.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const name = (
        app.candidateName ||
        app.applicantName ||
        "Candidate"
      ).replace(/\s+/g, "_");
      a.download = `${name}_Resume.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("Resume Downloaded");
    } catch {
      toast.error("Resume file could not be retrieved");
    } finally {
      setDownloadingId(null);
    }
  };

  if (isLoading && !job) {
    return (
      <div className="p-20 text-center space-y-3">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin mx-auto" />
        <p className="text-xs text-slate-400 font-semibold">
          Loading candidate ATS pipeline...
        </p>
      </div>
    );
  }

  return (
    <BlindModeProvider>
      <div className="flex flex-col h-[calc(100vh-5rem)] max-w-[1600px] mx-auto space-y-4">
        <PipelineHeaderToolbar
          job={job}
          totalApplicants={applications.length}
          viewMode={viewMode}
          onChangeView={setViewMode}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          isLoading={isLoading}
          onRefresh={loadPipelineData}
          onOpenOaBuilder={() => setOaModalOpen(true)}
          onEditJob={() => navigate(`/recruiter/jobs/${id}/edit`)}
        />

        {/* Stage Jump Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 shrink-0">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
            Pipeline Velocity:
          </span>
          {COLUMNS.map((col, idx) => {
            const count = applications.filter(
              (a) => a.status === col.status,
            ).length;
            return (
              <button
                key={col.status}
                type="button"
                onClick={() => {
                  if (viewMode === "BOARD" && boardRef.current) {
                    boardRef.current.scrollTo({
                      left: idx * 320,
                      behavior: "smooth",
                    });
                  }
                }}
                className={`px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap border ${
                  count > 0
                    ? "bg-white border-slate-300 text-slate-900 shadow-2xs hover:border-primary-500"
                    : "bg-slate-50/70 border-slate-200/60 text-slate-400 hover:text-slate-600"
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${col.badgeColor}`} />
                <span>{col.title}</span>
                <span className="font-mono text-[10px] px-1.5 rounded-full bg-slate-100 text-slate-700 font-bold">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Board vs List */}
        {viewMode === "BOARD" ? (
          <div
            ref={boardRef}
            className="flex-1 overflow-x-auto overflow-y-hidden pb-4 scroll-smooth"
          >
            <div className="flex gap-4 h-full min-w-max">
              {COLUMNS.map((col) => (
                <KanbanColumn
                  key={col.status}
                  status={col.status}
                  title={col.title}
                  badgeColor={col.badgeColor}
                  applications={filteredApps.filter(
                    (a) => a.status === col.status,
                  )}
                  onSelectCandidate={setSelectedCandidateId}
                  onMoveStage={setMovingApplication}
                />
              ))}
            </div>
          </div>
        ) : (
          <PipelineListView
            applications={filteredApps}
            downloadingId={downloadingId}
            onSelect={setSelectedCandidateId}
            onMoveStage={setMovingApplication}
            onDownloadResume={handleDownloadResume}
          />
        )}

        {movingApplication && (
          <MoveStageModal
            application={movingApplication}
            onClose={() => setMovingApplication(null)}
            onSuccess={loadPipelineData}
          />
        )}

        {selectedCandidateId && (
          <CandidateDetailDrawer
            applicationId={selectedCandidateId}
            onClose={() => setSelectedCandidateId(null)}
            onMoveStage={(app) => {
              setSelectedCandidateId(null);
              setMovingApplication(app);
            }}
          />
        )}

        {id && (
          <ScreeningTestBuilderModal
            isOpen={oaModalOpen}
            onClose={() => setOaModalOpen(false)}
            jobId={Number(id)}
            jobTitle={job?.title || "Job"}
          />
        )}
      </div>
    </BlindModeProvider>
  );
};
