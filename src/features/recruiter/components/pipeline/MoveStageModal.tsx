import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { recruiterService } from "@/services/recruiterService";
import {
  X,
  ArrowRight,
  Loader2,
  CheckCircle2,
  MessageSquare,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import type {
  ApplicationStatus,
  RecruiterApplicationSummary,
} from "../../types";

interface MoveStageModalProps {
  application: RecruiterApplicationSummary | null;
  onClose: () => void;
  onSuccess: () => void;
}

const REJECTION_REASONS = [
  "Tech stack / Skill set mismatch",
  "Salary expectation exceeds budget",
  "Notice period too long (>60 days)",
  "Location / Remote work constraint",
  "Interview evaluation insufficient",
  "Requisition filled / On hold",
];

export const MoveStageModal: React.FC<MoveStageModalProps> = ({
  application,
  onClose,
  onSuccess,
}) => {
  if (!application) return null;

  const displayName =
    application.candidateName || application.applicantName || "Candidate";

  const getAllowedTargets = (
    curr: ApplicationStatus,
  ): { status: ApplicationStatus; label: string; desc: string }[] => {
    switch (curr) {
      case "APPLIED":
        return [
          {
            status: "SHORTLISTED",
            label: "Shortlist Candidate",
            desc: "Passes initial screening",
          },
          {
            status: "REJECTED",
            label: "Decline / Reject",
            desc: "Does not meet requirements",
          },
        ];
      case "SHORTLISTED":
        return [
          {
            status: "INTERVIEW",
            label: "Schedule Interview",
            desc: "Advance to technical rounds",
          },
          {
            status: "REJECTED",
            label: "Decline / Reject",
            desc: "Archive application",
          },
        ];
      case "INTERVIEW":
        return [
          {
            status: "OFFER",
            label: "Extend Job Offer",
            desc: "Candidate cleared all evaluation rounds",
          },
          {
            status: "REJECTED",
            label: "Decline Candidate",
            desc: "Interview feedback was not sufficient",
          },
        ];
      case "OFFER":
        return [
          {
            status: "HIRED",
            label: "Mark as Hired",
            desc: "Offer accepted and joining confirmed",
          },
          {
            status: "REJECTED",
            label: "Offer Declined / Rescinded",
            desc: "Candidate rejected offer",
          },
        ];
      default:
        return [];
    }
  };

  const allowedTargets = getAllowedTargets(application.status);
  const [selectedStatus, setSelectedStatus] = useState<ApplicationStatus>(
    allowedTargets[0]?.status || "SHORTLISTED",
  );
  const [selectedReason, setSelectedReason] = useState<string>("");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSelectReasonTag = (reason: string) => {
    setSelectedReason(reason);
    if (!note || REJECTION_REASONS.some((r) => note.startsWith(r))) {
      setNote(reason);
    } else {
      setNote(`${reason} - ${note}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const finalNote = note.trim() || undefined;
      await recruiterService.changeApplicationStatus(application.id, {
        status: selectedStatus,
        note: finalNote,
      });
      toast.success("Stage Updated Successfully", {
        description: `${displayName} has been moved to ${selectedStatus}.`,
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error("Failed to update status", {
        description:
          err.response?.data?.message || "Invalid status transition.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in"
      />

      {/* Modal Dialog */}
      <div className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Move Candidate Stage
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Updating application for <strong>{displayName}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-2">
              Select Destination Stage
            </label>
            <div className="space-y-2">
              {allowedTargets.map((item) => (
                <button
                  key={item.status}
                  type="button"
                  onClick={() => setSelectedStatus(item.status)}
                  className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                    selectedStatus === item.status
                      ? item.status === "REJECTED"
                        ? "border-rose-300 bg-rose-50/70 text-rose-900 ring-2 ring-rose-200"
                        : "border-primary-600 bg-primary-50/70 text-primary-900 ring-2 ring-primary-200 shadow-xs"
                      : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold">{item.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                  {selectedStatus === item.status && (
                    <CheckCircle2
                      className={`w-4 h-4 ${
                        item.status === "REJECTED"
                          ? "text-rose-600"
                          : "text-primary-600"
                      }`}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* If Rejecting: Quick Reason Categorization Tags */}
          {selectedStatus === "REJECTED" && (
            <div className="space-y-2 p-3 bg-rose-50/60 rounded-xl border border-rose-100">
              <label className="text-[11px] font-bold text-rose-900 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                <span>Select Primary Rejection Reason</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {REJECTION_REASONS.map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => handleSelectReasonTag(reason)}
                    className={`text-[10px] px-2 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                      selectedReason === reason
                        ? "bg-rose-600 text-white font-bold"
                        : "bg-white text-rose-800 border border-rose-200 hover:bg-rose-100"
                    }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Recruiter Evaluation Note */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                <span>
                  {selectedStatus === "REJECTED"
                    ? "Rejection Note & Feedback"
                    : "Feedback / Evaluation Note (Optional)"}
                </span>
              </label>
              <span className="text-[10px] text-slate-400 font-mono">
                {note.length}/500
              </span>
            </div>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={500}
              rows={3}
              placeholder={
                selectedStatus === "REJECTED"
                  ? "Select a reason above or add specific feedback for why this candidate was declined..."
                  : "e.g. Cleared technical interview with 8.5/10. Strong system design knowledge."
              }
              className="w-full p-3 text-xs rounded-xl border border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100 transition-all resize-none"
            />
          </div>

          {/* Modal Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-10 px-4 text-xs font-semibold rounded-xl cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting}
              className={`h-10 px-5 text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5 ${
                selectedStatus === "REJECTED"
                  ? "bg-rose-600 hover:bg-rose-700 text-white"
                  : ""
              }`}
            >
              {isSubmitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ArrowRight className="w-3.5 h-3.5" />
              )}
              <span>Confirm Move</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
