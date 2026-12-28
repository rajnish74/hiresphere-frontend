import { HiringAgentWorkflowCard } from "../components/agent/HiringAgentWorkflowCard";
import { RecruiterRagCopilotCard } from "../components/RecruiterRagCopilotCard";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { CheckCircle2, Loader2, Mail, RefreshCw, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { recruiterService } from "@/services/recruiterService";
import { bulkOpsService } from "@/services/bulkOpsService";
import { getErrorMessage } from "@/lib/errors";
import { CandidateDetailDrawer } from "../components/pipeline/CandidateDetailDrawer";
import { MoveStageModal } from "../components/pipeline/MoveStageModal";
import { CandidatesFilterBar } from "../components/candidates/CandidatesFilterBar";
import {
  CandidatesTable,
  type EnrichedCandidate,
} from "../components/candidates/CandidatesTable";
import { BulkEmailModal } from "../components/candidates/BulkEmailModal";
import { ResumePreviewModal } from "../components/candidates/ResumePreviewModal";
import type { JobSummaryResponse, RecruiterApplicationSummary } from "../types";

export const AllCandidatesPage: React.FC = () => {
  const [candidates, setCandidates] = useState<EnrichedCandidate[]>([]);
  const [jobs, setJobs] = useState<JobSummaryResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedJobId, setSelectedJobId] = useState<string>("ALL");
  const [selectedStage, setSelectedStage] = useState<string>("ALL");

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isBulkMoving, setIsBulkMoving] = useState(false);
  const [bulkEmailOpen, setBulkEmailOpen] = useState(false);

  const [selectedCandidateId, setSelectedCandidateId] = useState<number | null>(
    null,
  );
  const [movingApplication, setMovingApplication] =
    useState<RecruiterApplicationSummary | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [previewingId, setPreviewingId] = useState<number | null>(null);
  const [previewResume, setPreviewResume] = useState<{
    url: string;
    name: string;
  } | null>(null);

  const fetchAllCandidates = useCallback(async () => {
    setIsLoading(true);
    try {
      const jobsRes = await recruiterService.listJobs(undefined, 0, 100);
      const jobList: JobSummaryResponse[] = jobsRes?.data?.content || [];
      setJobs(jobList);

      if (jobList.length === 0) {
        setCandidates([]);
        return;
      }

      const results = await Promise.all(
        jobList.map(async (j) => {
          try {
            const res = await recruiterService.getJobApplications(
              j.id,
              undefined,
              0,
              100,
            );
            const content: RecruiterApplicationSummary[] =
              res?.data?.content || [];
            return content.map((app) => ({
              ...app,
              jobTitle: j.title,
              jobId: j.id,
            }));
          } catch {
            return [];
          }
        }),
      );

      const combined = results
        .flat()
        .sort(
          (a, b) =>
            new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime(),
        );
      setCandidates(combined);
    } catch {
      toast.error("Failed to load candidate applications");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAllCandidates();
  }, [fetchAllCandidates]);

  useEffect(() => {
    const onRealtime = () => void fetchAllCandidates();
    window.addEventListener("hiresphere:realtime-sync", onRealtime);
    return () =>
      window.removeEventListener("hiresphere:realtime-sync", onRealtime);
  }, [fetchAllCandidates]);

  const jobCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const c of candidates) {
      if (c.jobId) counts[c.jobId] = (counts[c.jobId] ?? 0) + 1;
    }
    return counts;
  }, [candidates]);

  const filteredCandidates = useMemo(() => {
    const query = searchTerm.toLowerCase();
    return candidates.filter((c) => {
      const name = (c.candidateName || c.applicantName || "").toLowerCase();
      const headline = (
        c.candidateHeadline ||
        c.applicantEmail ||
        ""
      ).toLowerCase();
      const role = (c.jobTitle || "").toLowerCase();
      const matchesSearch =
        !query ||
        name.includes(query) ||
        headline.includes(query) ||
        role.includes(query);
      const matchesJob =
        selectedJobId === "ALL" || String(c.jobId) === selectedJobId;
      const matchesStage =
        selectedStage === "ALL" || c.status === selectedStage;
      return matchesSearch && matchesJob && matchesStage;
    });
  }, [candidates, searchTerm, selectedJobId, selectedStage]);

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleAll = () => {
    const allSelected =
      filteredCandidates.length > 0 &&
      filteredCandidates.every((c) => selectedIds.includes(c.id));
    setSelectedIds(allSelected ? [] : filteredCandidates.map((c) => c.id));
  };

  const handleBulkMove = async (targetStatus: "SHORTLISTED" | "REJECTED") => {
    if (selectedIds.length === 0) return;
    setIsBulkMoving(true);
    try {
      const res = await bulkOpsService.bulkMoveStage(
        selectedIds,
        targetStatus,
        targetStatus === "SHORTLISTED"
          ? "Shortlisted via bulk review."
          : "Not moving forward at this stage.",
      );
      toast.success(
        `Updated ${res.updatedCount} candidate${res.updatedCount === 1 ? "" : "s"}${
          res.skippedCount > 0 ? ` (${res.skippedCount} skipped)` : ""
        }`,
      );
      setSelectedIds([]);
      await fetchAllCandidates();
    } catch (err) {
      toast.error(getErrorMessage(err, "Bulk stage update failed"));
    } finally {
      setIsBulkMoving(false);
    }
  };

  const handlePreviewResume = async (
    e: React.MouseEvent,
    candidate: EnrichedCandidate,
  ) => {
    e.stopPropagation();
    setPreviewingId(candidate.id);
    try {
      const blob = await recruiterService.downloadCandidateResume(candidate.id);
      const pdfBlob = new Blob([blob], { type: "application/pdf" });
      const url = window.URL.createObjectURL(pdfBlob);
      setPreviewResume({
        url,
        name: candidate.candidateName || candidate.applicantName || "Candidate",
      });
    } catch {
      toast.error("Resume file could not be previewed");
    } finally {
      setPreviewingId(null);
    }
  };

  const handleDownloadResume = async (
    e: React.MouseEvent,
    candidate: EnrichedCandidate,
  ) => {
    e.stopPropagation();
    setDownloadingId(candidate.id);
    try {
      const blob = await recruiterService.downloadCandidateResume(candidate.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const safeName = (
        candidate.candidateName ||
        candidate.applicantName ||
        "Candidate"
      ).replace(/\s+/g, "_");
      a.download = `${safeName}_Resume.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("Resume Downloaded Successfully");
    } catch {
      toast.error("Resume file could not be retrieved");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-20">
      <RecruiterRagCopilotCard />
      <HiringAgentWorkflowCard />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              All Candidates &amp; Talent Pool
            </h1>
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-700 border border-primary-200">
              {filteredCandidates.length} Candidates
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Evaluate, filter, preview resumes, and run bulk actions across all
            openings.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={fetchAllCandidates}
          className="h-10 px-3.5 rounded-xl border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer self-start sm:self-auto flex items-center gap-1.5 shadow-2xs"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`}
          />
          <span>Refresh</span>
        </Button>
      </div>

      <CandidatesFilterBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedJobId={selectedJobId}
        onJobChange={setSelectedJobId}
        selectedStage={selectedStage}
        onStageChange={setSelectedStage}
        jobs={jobs}
        jobCounts={jobCounts}
      />

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary-200 bg-primary-50/70 px-4 py-3 shadow-2xs">
          <span className="text-xs font-extrabold text-primary-900">
            {selectedIds.length} candidate{selectedIds.length === 1 ? "" : "s"}{" "}
            selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isBulkMoving}
              onClick={() => void handleBulkMove("SHORTLISTED")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {isBulkMoving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              Bulk Shortlist
            </button>
            <button
              type="button"
              disabled={isBulkMoving}
              onClick={() => void handleBulkMove("REJECTED")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"
            >
              <XCircle className="h-3.5 w-3.5" /> Bulk Reject
            </button>
            <button
              type="button"
              onClick={() => setBulkEmailOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-primary-700"
            >
              <Mail className="h-3.5 w-3.5" /> Send Bulk Email
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      <CandidatesTable
        candidates={filteredCandidates}
        selectedIds={selectedIds}
        downloadingId={downloadingId}
        previewingId={previewingId}
        onToggleSelect={toggleSelect}
        onToggleAll={toggleAll}
        onSelect={setSelectedCandidateId}
        onPreviewResume={handlePreviewResume}
        onDownloadResume={handleDownloadResume}
        onMoveStage={setMovingApplication}
      />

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

      {movingApplication && (
        <MoveStageModal
          application={movingApplication}
          onClose={() => setMovingApplication(null)}
          onSuccess={fetchAllCandidates}
        />
      )}

      <BulkEmailModal
        open={bulkEmailOpen}
        selectedIds={selectedIds}
        onClose={() => setBulkEmailOpen(false)}
        onSent={() => setSelectedIds([])}
      />

      <ResumePreviewModal
        blobUrl={previewResume?.url ?? null}
        candidateName={previewResume?.name ?? ""}
        onClose={() => {
          if (previewResume?.url) window.URL.revokeObjectURL(previewResume.url);
          setPreviewResume(null);
        }}
      />
    </div>
  );
};
