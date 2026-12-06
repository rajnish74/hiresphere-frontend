import React from "react";
import {
  Briefcase,
  ChevronRight,
  Clock,
  Download,
  Eye,
  Loader2,
  Users,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { TriageStatusBadge } from "../dashboard/triage/TriageStatusBadge";
import type { RecruiterApplicationSummary } from "../../types";

export interface EnrichedCandidate extends RecruiterApplicationSummary {
  jobTitle?: string;
  jobId?: number;
}

interface CandidatesTableProps {
  candidates: EnrichedCandidate[];
  selectedIds: number[];
  downloadingId: number | null;
  previewingId: number | null;
  onToggleSelect: (id: number) => void;
  onToggleAll: () => void;
  onSelect: (id: number) => void;
  onPreviewResume: (e: React.MouseEvent, candidate: EnrichedCandidate) => void;
  onDownloadResume: (e: React.MouseEvent, candidate: EnrichedCandidate) => void;
  onMoveStage: (candidate: EnrichedCandidate) => void;
}

export const CandidatesTable: React.FC<CandidatesTableProps> = ({
  candidates,
  selectedIds,
  downloadingId,
  previewingId,
  onToggleSelect,
  onToggleAll,
  onSelect,
  onPreviewResume,
  onDownloadResume,
  onMoveStage,
}) => {
  const allSelected =
    candidates.length > 0 &&
    candidates.every((c) => selectedIds.includes(c.id));

  return (
    <Card className="bg-white border-slate-200/90 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
            <tr>
              <th className="py-3 pl-5 pr-2 w-10">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={onToggleAll}
                  aria-label="Select all candidates"
                  className="h-3.5 w-3.5 cursor-pointer rounded border-slate-300 text-primary-600"
                />
              </th>
              <th className="py-3 px-3">Candidate</th>
              <th className="py-3 px-4">Role Applied For</th>
              <th className="py-3 px-4">Applied Date</th>
              <th className="py-3 px-4">Current ATS Stage</th>
              <th className="py-3 px-5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {candidates.length > 0 ? (
              candidates.map((candidate) => {
                const displayName =
                  candidate.candidateName ||
                  candidate.applicantName ||
                  "Candidate";
                const displayHeadline =
                  candidate.candidateHeadline ||
                  candidate.applicantEmail ||
                  "Applicant";
                const initials =
                  displayName
                    .split(" ")
                    .filter(Boolean)
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .substring(0, 2) || "CA";
                const isSelected = selectedIds.includes(candidate.id);
                const isWithdrawn = candidate.status === "WITHDRAWN";

                return (
                  <tr
                    key={candidate.id}
                    onClick={() => onSelect(candidate.id)}
                    className={`transition-colors cursor-pointer group ${
                      isSelected ? "bg-primary-50/40" : "hover:bg-slate-50/80"
                    }`}
                  >
                    <td
                      className="py-3.5 pl-5 pr-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelect(candidate.id)}
                        aria-label={`Select ${displayName}`}
                        className="h-3.5 w-3.5 cursor-pointer rounded border-slate-300 text-primary-600"
                      />
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-500 to-violet-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-slate-900 group-hover:text-primary-600 transition-colors truncate">
                            {displayName}
                          </h4>
                          <p className="text-[11px] text-slate-400 truncate">
                            {displayHeadline}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 text-slate-800 font-semibold">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[200px]">
                          {candidate.jobTitle || "Job Opening"}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-500 font-medium whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>
                          {new Date(candidate.appliedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <TriageStatusBadge status={candidate.status} />
                    </td>

                    <td className="py-3.5 px-5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Inline Resume Preview */}
                        <button
                          type="button"
                          onClick={(e) => onPreviewResume(e, candidate)}
                          disabled={
                            isWithdrawn || previewingId === candidate.id
                          }
                          title={
                            isWithdrawn
                              ? "Resume unavailable (candidate withdrew)"
                              : "Preview Resume"
                          }
                          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-primary-200 hover:text-primary-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {previewingId === candidate.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-primary-600" />
                          ) : (
                            <Eye className="h-3.5 w-3.5 shrink-0" />
                          )}
                          <span>Resume</span>
                        </button>

                        {/* Download Resume */}
                        <button
                          type="button"
                          onClick={(e) => onDownloadResume(e, candidate)}
                          disabled={
                            isWithdrawn || downloadingId === candidate.id
                          }
                          title={
                            isWithdrawn
                              ? "Resume unavailable (candidate withdrew)"
                              : "Download Resume PDF"
                          }
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-2xs transition-colors hover:border-primary-200 hover:text-primary-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {downloadingId === candidate.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-primary-600" />
                          ) : (
                            <Download className="h-3.5 w-3.5 shrink-0" />
                          )}
                        </button>

                        {!isWithdrawn && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              onMoveStage(candidate);
                            }}
                            className="h-8 px-2.5 text-xs font-bold text-slate-700 hover:text-primary-600 hover:border-primary-200 border-slate-200 rounded-lg cursor-pointer shadow-2xs"
                          >
                            <span>Move</span>
                            <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                          </Button>
                        )}

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onSelect(candidate.id)}
                          className="h-8 w-8 p-0 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4 mx-auto" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="py-14 text-center text-slate-400">
                  <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="font-semibold text-xs text-slate-600">
                    No candidate applications match current filters
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Try resetting your search query or selecting &quot;All
                    Stages&quot;.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
