import React, { useState, useMemo, useEffect } from "react";
import { ChevronLeft, ChevronRight, Users } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { recruiterService } from "@/services/recruiterService";
import { getErrorMessage } from "@/lib/errors";
import { TriageToolbar } from "./triage/TriageToolbar";
import { TriageTableRow } from "./triage/TriageTableRow";
import { BulkActionBar } from "./triage/BulkActionBar";
import { QuickInviteModal } from "./triage/QuickInviteModal";
import { ResumePreviewModal } from "../candidates/ResumePreviewModal";
import type {
  ApplicationStatus,
  RecruiterApplicationSummary,
} from "../../types";

export interface EnrichedApplication extends RecruiterApplicationSummary {
  jobTitle?: string;
  jobId?: number;
}

interface CompanyApplicationsTableProps {
  applications: EnrichedApplication[];
  onSelectCandidate: (id: number) => void;
  onMoveStage: (application: RecruiterApplicationSummary) => void;
  onRefresh: () => void;
  activeStatusTab: "ALL" | ApplicationStatus;
  onChangeStatusTab: (status: "ALL" | ApplicationStatus) => void;
}

function exportAppsToCsv(list: EnrichedApplication[], filenamePrefix: string) {
  const headers = [
    "Candidate Name",
    "Email",
    "Headline",
    "Applied Requisition",
    "Stage",
    "Expected CTC",
    "Available From",
    "Applied Date",
  ];

  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

  const rows = list.map((app) => [
    esc(app.candidateName || app.applicantName || "Candidate"),
    esc(app.applicantEmail || ""),
    esc(app.candidateHeadline || ""),
    esc(app.jobTitle || ""),
    esc(app.status),
    esc(app.expectedSalary ?? "N/A"),
    esc(app.availableFrom ?? "N/A"),
    esc(new Date(app.appliedAt).toLocaleDateString()),
  ]);

  const csvContent =
    "data:text/csv;charset=utf-8," +
    [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

  const link = document.createElement("a");
  link.href = encodeURI(csvContent);
  link.download = `${filenamePrefix}_${new Date().toISOString().split("T")[0]}.csv`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export const CompanyApplicationsTable: React.FC<
  CompanyApplicationsTableProps
> = ({
  applications,
  onSelectCandidate,
  onMoveStage,
  onRefresh,
  activeStatusTab,
  onChangeStatusTab,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedJobTitle, setSelectedJobTitle] = useState<string>("ALL");
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [selectedCandidateIds, setSelectedCandidateIds] = useState<number[]>(
    [],
  );
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [inviteTargetApp, setInviteTargetApp] =
    useState<EnrichedApplication | null>(null);
  const [previewResume, setPreviewResume] = useState<{
    url: string;
    name: string;
  } | null>(null);

  // Pagination state
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const { uniqueJobTitles, jobCounts } = useMemo(() => {
    const counts: Record<string, number> = {};
    const titles: string[] = [];

    applications.forEach((app) => {
      const title = app.jobTitle || "Other";
      counts[title] = (counts[title] || 0) + 1;

      if (!titles.includes(title)) titles.push(title);
    });

    return { uniqueJobTitles: titles, jobCounts: counts };
  }, [applications]);

  const filteredApps = useMemo(() => {
    const query = searchTerm.toLowerCase();

    return applications.filter((app) => {
      const name = (app.candidateName || app.applicantName || "").toLowerCase();

      const headline = (
        app.candidateHeadline ||
        app.applicantEmail ||
        ""
      ).toLowerCase();

      const role = (app.jobTitle || "").toLowerCase();

      const matchesSearch =
        !query ||
        name.includes(query) ||
        headline.includes(query) ||
        role.includes(query);

      const matchesStatus =
        activeStatusTab === "ALL" || app.status === activeStatusTab;

      const matchesJob =
        selectedJobTitle === "ALL" || app.jobTitle === selectedJobTitle;

      return matchesSearch && matchesStatus && matchesJob;
    });
  }, [applications, searchTerm, activeStatusTab, selectedJobTitle]);

  // Reset pagination whenever filters or page size change
  useEffect(() => {
    setPage(1);
  }, [searchTerm, activeStatusTab, selectedJobTitle, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredApps.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedApps = filteredApps.slice(startIdx, startIdx + pageSize);

  const handleToggleSelect = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();

    setSelectedCandidateIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleToggleSelectAll = () => {
    setSelectedCandidateIds(
      selectedCandidateIds.length === filteredApps.length
        ? []
        : filteredApps.map((a) => a.id),
    );
  };

  const handleBulkShortlist = async () => {
    const targets = filteredApps.filter(
      (a) => selectedCandidateIds.includes(a.id) && a.status === "APPLIED",
    );

    if (targets.length === 0) {
      toast.info("Selected candidates are already past the screening stage.");
      return;
    }

    setIsBulkProcessing(true);

    try {
      await Promise.all(
        targets.map((app) =>
          recruiterService.changeApplicationStatus(app.id, {
            status: "SHORTLISTED",
            note: "Shortlisted via bulk triage action.",
          }),
        ),
      );

      toast.success(`Successfully shortlisted ${targets.length} candidates!`);
      setSelectedCandidateIds([]);
      onRefresh();
    } catch {
      toast.error("Failed to complete bulk shortlist action.");
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkDecline = async () => {
    const targets = filteredApps.filter(
      (a) =>
        selectedCandidateIds.includes(a.id) &&
        a.status !== "HIRED" &&
        a.status !== "WITHDRAWN",
    );

    if (targets.length === 0) {
      toast.info("No active candidates selected to decline.");
      return;
    }

    setIsBulkProcessing(true);

    try {
      await Promise.all(
        targets.map((app) =>
          recruiterService.changeApplicationStatus(app.id, {
            status: "REJECTED",
            note: "Declined via bulk recruitment triage.",
          }),
        ),
      );

      toast.success(`Archived ${targets.length} applications.`);
      setSelectedCandidateIds([]);
      onRefresh();
    } catch {
      toast.error("Failed to complete bulk decline action.");
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleDownloadResume = async (
    e: React.MouseEvent,
    app: EnrichedApplication,
  ) => {
    e.stopPropagation();
    setDownloadingId(app.id);

    try {
      const blob = await recruiterService.downloadCandidateResume(app.id);
      const pdfBlob = new Blob([blob], { type: "application/pdf" });
      const url = window.URL.createObjectURL(pdfBlob);

      setPreviewResume({
        url,
        name: app.candidateName || app.applicantName || "Candidate",
      });
    } catch {
      toast.error("Resume file could not be previewed");
    } finally {
      setDownloadingId(null);
    }
  };

  const handleQuickAdvance = async (
    e: React.MouseEvent,
    app: EnrichedApplication,
    targetStatus: ApplicationStatus,
  ) => {
    e.stopPropagation();
    setUpdatingId(app.id);

    try {
      await recruiterService.changeApplicationStatus(app.id, {
        status: targetStatus,
        note: `Fast-tracked to ${targetStatus} via one-tap stream triage.`,
      });

      toast.success(`Application updated to ${targetStatus}`);
      onRefresh();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update status"));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <>
      <Card className="bg-white border-slate-200/90 shadow-xs overflow-hidden">
        <TriageToolbar
          totalCount={applications.length}
          filteredCount={filteredApps.length}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          selectedJobTitle={selectedJobTitle}
          onSelectJobTitle={setSelectedJobTitle}
          uniqueJobTitles={uniqueJobTitles}
          jobCounts={jobCounts}
          activeStatusTab={activeStatusTab}
          onChangeStatusTab={onChangeStatusTab}
          onExportCSV={() => {
            if (filteredApps.length === 0) {
              toast.error("No candidate rows match current filters to export.");
              return;
            }

            exportAppsToCsv(filteredApps, "HireSphere_Candidates");
            toast.success(`Exported ${filteredApps.length} candidates to CSV`);
          }}
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 pl-4 pr-1 w-8 text-center">
                  <input
                    type="checkbox"
                    checked={
                      filteredApps.length > 0 &&
                      selectedCandidateIds.length === filteredApps.length
                    }
                    onChange={handleToggleSelectAll}
                    className="w-4 h-4 rounded-md border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer accent-primary-600"
                    title="Select All Filtered Candidates"
                  />
                </th>
                <th className="py-3 px-3">Candidate &amp; Details</th>
                <th className="py-3 px-4">Applied Requisition</th>
                <th className="py-3 px-4">Applied &amp; SLA</th>
                <th className="py-3 px-4">Current Stage</th>
                <th className="py-3 px-5 text-right">
                  Quick Triage &amp; Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {paginatedApps.length > 0 ? (
                paginatedApps.map((app) => (
                  <TriageTableRow
                    key={app.id}
                    app={app}
                    isUpdating={updatingId === app.id}
                    isDownloading={downloadingId === app.id}
                    isSelected={selectedCandidateIds.includes(app.id)}
                    onToggleSelect={handleToggleSelect}
                    onSelectCandidate={onSelectCandidate}
                    onQuickAdvance={handleQuickAdvance}
                    onDownloadResume={handleDownloadResume}
                    onOpenMoveModal={(targetApp) => onMoveStage(targetApp)}
                    onOpenInviteModal={(targetApp) =>
                      setInviteTargetApp(targetApp)
                    }
                  />
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-slate-400">
                    <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-semibold text-xs text-slate-600">
                      No candidate applications match this stage or filter
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Try changing your search term or stage filter above.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {filteredApps.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs text-slate-600">
            <div className="flex items-center gap-3">
              <span>
                Showing{" "}
                <strong className="text-slate-900">
                  {startIdx + 1}–
                  {Math.min(startIdx + pageSize, filteredApps.length)}
                </strong>{" "}
                of{" "}
                <strong className="text-slate-900">
                  {filteredApps.length}
                </strong>
              </span>

              <div className="flex items-center gap-1">
                <span className="text-[11px] text-slate-400">Per page:</span>

                {[5, 10, 20].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setPageSize(size)}
                    className={`cursor-pointer rounded-lg px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                      pageSize === size
                        ? "bg-primary-600 text-white"
                        : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>

              <span className="text-[11px] font-semibold text-slate-500">
                Page {safePage} of {totalPages}
              </span>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </Card>

      <BulkActionBar
        selectedCount={selectedCandidateIds.length}
        onBulkShortlist={handleBulkShortlist}
        onBulkDecline={handleBulkDecline}
        onBulkExportCSV={() => {
          const selected = filteredApps.filter((a) =>
            selectedCandidateIds.includes(a.id),
          );

          if (selected.length === 0) return;

          exportAppsToCsv(selected, "HireSphere_Selected_Candidates");
          toast.success(
            `Exported ${selected.length} selected candidates to CSV`,
          );
        }}
        onClearSelection={() => setSelectedCandidateIds([])}
        isProcessing={isBulkProcessing}
      />

      {inviteTargetApp && (
        <QuickInviteModal
          application={inviteTargetApp}
          onClose={() => setInviteTargetApp(null)}
        />
      )}

      <ResumePreviewModal
        blobUrl={previewResume?.url ?? null}
        candidateName={previewResume?.name ?? ""}
        onClose={() => {
          if (previewResume?.url) {
            window.URL.revokeObjectURL(previewResume.url);
          }
          setPreviewResume(null);
        }}
      />
    </>
  );
};
