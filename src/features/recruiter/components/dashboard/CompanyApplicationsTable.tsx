import React, { useState, useMemo } from "react";
import { Users } from "lucide-react";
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
              {filteredApps.length > 0 ? (
                filteredApps.map((app) => (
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
          if (previewResume?.url) window.URL.revokeObjectURL(previewResume.url);
          setPreviewResume(null);
        }}
      />
    </>
  );
};
