import React from "react";
import { Button } from "@/components/ui/Button";
import {
  Clock,
  Briefcase,
  Check,
  X,
  ChevronRight,
  Loader2,
  FileText,
  IndianRupee,
  Award,
  Calendar,
  Mail,
  CheckCircle2,
} from "lucide-react";
import { TriageStatusBadge } from "./TriageStatusBadge";
import type { ApplicationStatus } from "../../../types";
import type { EnrichedApplication } from "../CompanyApplicationsTable";

interface TriageTableRowProps {
  app: EnrichedApplication;
  isUpdating: boolean;
  isDownloading: boolean;
  isSelected: boolean;
  onToggleSelect: (e: React.MouseEvent, id: number) => void;
  onSelectCandidate: (id: number) => void;
  onQuickAdvance: (
    e: React.MouseEvent,
    app: EnrichedApplication,
    target: ApplicationStatus,
  ) => void;
  onDownloadResume: (e: React.MouseEvent, app: EnrichedApplication) => void;
  onOpenMoveModal: (app: EnrichedApplication) => void;
  onOpenInviteModal: (app: EnrichedApplication) => void;
}

export const TriageTableRow: React.FC<TriageTableRowProps> = ({
  app,
  isUpdating,
  isDownloading,
  isSelected,
  onToggleSelect,
  onSelectCandidate,
  onQuickAdvance,
  onDownloadResume,
  onOpenMoveModal,
  onOpenInviteModal,
}) => {
  const displayName = app.candidateName || app.applicantName || "Candidate";
  const displayHeadline =
    app.candidateHeadline || app.applicantEmail || "Applicant";
  const displayEmail = app.applicantEmail;
  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2) || "CA";

  // Calculate review SLA / ageing
  const getSlaBadge = (appliedAt: string, status: ApplicationStatus) => {
    if (status !== "APPLIED") return null;

    const appliedTime = new Date(appliedAt).getTime();
    if (Number.isNaN(appliedTime)) return null;

    const hoursElapsed = (Date.now() - appliedTime) / (1000 * 60 * 60);

    if (hoursElapsed < 24) {
      return (
        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/90 whitespace-nowrap">
          New • &lt;24h
        </span>
      );
    }
    if (hoursElapsed < 48) {
      return (
        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/90 whitespace-nowrap">
          Pending • 1d
        </span>
      );
    }
    const days = Math.max(2, Math.floor(hoursElapsed / 24));
    return (
      <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200/90 animate-pulse whitespace-nowrap">
        SLA Breached • {days}d ago
      </span>
    );
  };

  const slaBadge = getSlaBadge(app.appliedAt, app.status);

  return (
    <tr
      onClick={() => onSelectCandidate(app.id)}
      className={`transition-colors cursor-pointer group ${
        isSelected
          ? "bg-primary-50/40 hover:bg-primary-50/60"
          : "hover:bg-slate-50/80"
      }`}
    >
      {/* 0. Selection Checkbox */}
      <td
        className="py-3.5 pl-4 pr-1 w-8 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => onToggleSelect(e as any, app.id)}
          className="w-4 h-4 rounded-md border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer accent-primary-600"
        />
      </td>

      {/* 1. Candidate Info + Rich Metadata Chips */}
      <td className="py-3.5 px-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary-500 to-violet-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
            {initials}
          </div>
          <div className="min-w-0 space-y-1">
            <div>
              <h4 className="font-bold text-slate-900 group-hover:text-primary-600 transition-colors truncate">
                {displayName}
              </h4>
              <p className="text-[11px] text-slate-500 truncate leading-tight flex items-center gap-1.5">
                <span>{displayHeadline}</span>
                {displayEmail && displayHeadline !== displayEmail && (
                  <>
                    <span>•</span>
                    <span className="text-slate-400 flex items-center gap-0.5">
                      <Mail className="w-3 h-3" />
                      {displayEmail}
                    </span>
                  </>
                )}
              </p>
            </div>

            {/* Metadata Micro-Chips (CTC, Notice Period, Resume) */}
            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
              {app.expectedSalary && (
                <span className="text-[9px] font-mono font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md flex items-center gap-1 whitespace-nowrap border border-slate-200/60">
                  <IndianRupee className="w-2.5 h-2.5 text-slate-500" />
                  <span>{String(app.expectedSalary)} CTC</span>
                </span>
              )}

              {app.availableFrom && (
                <span className="text-[9px] font-semibold text-primary-700 bg-primary-50 px-2 py-0.5 rounded-md border border-primary-100 whitespace-nowrap">
                  Avail: {String(app.availableFrom)}
                </span>
              )}

              <span className="text-[9px] font-semibold text-slate-600 bg-slate-50 px-1.5 py-0.5 rounded-md border border-slate-200/60 flex items-center gap-1 whitespace-nowrap">
                <FileText className="w-2.5 h-2.5 text-primary-500" />
                <span>PDF Application</span>
              </span>
            </div>
          </div>
        </div>
      </td>

      {/* 2. Job Title */}
      <td className="py-3.5 px-4">
        <div className="flex items-center gap-1.5 text-slate-800 font-semibold">
          <Briefcase className="w-3.5 h-3.5 text-primary-500 shrink-0" />
          <span className="truncate max-w-[190px]">
            {app.jobTitle || "Job Opening"}
          </span>
        </div>
      </td>

      {/* 3. Date & SLA Status */}
      <td className="py-3.5 px-4 whitespace-nowrap">
        <div className="space-y-1">
          <div className="flex items-center gap-1 text-slate-500 font-medium text-[11px]">
            <Clock className="w-3 h-3 text-slate-400" />
            <span>{new Date(app.appliedAt).toLocaleDateString()}</span>
          </div>
          {slaBadge ? (
            <div>{slaBadge}</div>
          ) : (
            <span className="text-[10px] text-slate-400 font-medium">
              {app.status === "INTERVIEW"
                ? "In Evaluation"
                : app.status === "SHORTLISTED"
                  ? "Screened"
                  : app.status === "HIRED"
                    ? "Offer Accepted"
                    : app.status === "WITHDRAWN"
                      ? "Candidate Withdrawn"
                      : "Processed"}
            </span>
          )}
        </div>
      </td>

      {/* 4. Current Stage Badge */}
      <td className="py-3.5 px-4">
        <TriageStatusBadge status={app.status} />
      </td>

      {/* 5. Quick Triage & Actions */}
      <td className="py-3.5 px-5 text-right">
        <div className="flex items-center justify-end gap-1.5 sm:gap-2">
          {isUpdating ? (
            <div className="flex items-center gap-1 text-xs text-primary-600 font-semibold py-1 px-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Updating...</span>
            </div>
          ) : (
            <>
              {/* Shortlist button for APPLIED */}
              {app.status === "APPLIED" && (
                <button
                  type="button"
                  title="Shortlist applicant for technical screening"
                  onClick={(e) => onQuickAdvance(e, app, "SHORTLISTED")}
                  className="h-7 px-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/90 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                >
                  <Check className="w-3 h-3" />
                  <span>Shortlist</span>
                </button>
              )}

              {/* Interview button for SHORTLISTED */}
              {app.status === "SHORTLISTED" && (
                <button
                  type="button"
                  title="Advance candidate to technical interview round"
                  onClick={(e) => onQuickAdvance(e, app, "INTERVIEW")}
                  className="h-7 px-2.5 bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-200/90 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                >
                  <Calendar className="w-3 h-3" />
                  <span>Interview</span>
                </button>
              )}

              {/* Offer button for INTERVIEW */}
              {app.status === "INTERVIEW" && (
                <button
                  type="button"
                  title="Extend job offer to candidate"
                  onClick={(e) => onQuickAdvance(e, app, "OFFER")}
                  className="h-7 px-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/90 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                >
                  <Award className="w-3 h-3" />
                  <span>Extend Offer</span>
                </button>
              )}

              {/* Confirm Hire button for OFFER */}
              {app.status === "OFFER" && (
                <button
                  type="button"
                  title="Confirm candidate offer acceptance and hire"
                  onClick={(e) => onQuickAdvance(e, app, "HIRED")}
                  className="h-7 px-2.5 bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200/90 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Confirm Hire</span>
                </button>
              )}

              {/* 1-Tap Interview Email Invite (YEH RAHA EMAIL BUTTON!) */}
              {(app.status === "SHORTLISTED" || app.status === "INTERVIEW") && (
                <button
                  type="button"
                  title="Send Interview Invitation Email"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenInviteModal(app);
                  }}
                  className="h-7 px-2.5 bg-primary-50 hover:bg-primary-100 text-primary-700 border border-primary-200 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                >
                  <Mail className="w-3.5 h-3.5 text-primary-600" />
                  <span>Invite</span>
                </button>
              )}

              {/* Decline Button (Hidden on WITHDRAWN, REJECTED, and HIRED) */}
              {app.status !== "REJECTED" &&
                app.status !== "HIRED" &&
                app.status !== "WITHDRAWN" && (
                  <button
                    type="button"
                    title="Decline candidate with structured feedback note"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenMoveModal(app);
                    }}
                    className="h-7 px-2 bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
                  >
                    <X className="w-3 h-3 text-rose-500" />
                    <span className="hidden sm:inline">Decline</span>
                  </button>
                )}
            </>
          )}

          {/* Labeled Resume Download Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => onDownloadResume(e, app)}
            disabled={isDownloading}
            title="Download applicant resume PDF"
            className="h-7 px-2.5 text-xs font-semibold text-slate-600 hover:text-primary-600 border-slate-200 hover:border-primary-200 bg-white rounded-lg cursor-pointer flex items-center gap-1 shadow-2xs"
          >
            {isDownloading ? (
              <Loader2 className="w-3 h-3 animate-spin text-primary-600" />
            ) : (
              <FileText className="w-3 h-3 text-slate-400 group-hover:text-primary-500" />
            )}
            <span>Resume</span>
          </Button>

          {/* View Profile Drawer Button */}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onSelectCandidate(app.id)}
            title="Open comprehensive candidate background drawer"
            className="h-7 px-2 text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg text-xs font-bold flex items-center gap-0.5 cursor-pointer"
          >
            <span>View</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      </td>
    </tr>
  );
};
