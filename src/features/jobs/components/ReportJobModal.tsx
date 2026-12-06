import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Flag, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import { jobService, type JobReportReason } from "@/services/jobService";
import { getErrorMessage } from "@/lib/errors";

interface ReportJobModalProps {
  isOpen: boolean;
  jobId: number | string;
  jobTitle: string;
  onClose: () => void;
}

const REASON_OPTIONS: { value: JobReportReason; label: string }[] = [
  { value: "SCAM", label: "Scam or Fraudulent Listing" },
  { value: "MISLEADING", label: "Misleading Salary or Role Details" },
  { value: "SPAM_OR_DUPLICATE", label: "Spam or Duplicate Posting" },
  { value: "DISCRIMINATORY", label: "Discriminatory or Inappropriate" },
  { value: "OTHER", label: "Other Policy Violation" },
];

export const ReportJobModal: React.FC<ReportJobModalProps> = ({
  isOpen,
  jobId,
  jobTitle,
  onClose,
}) => {
  const [reason, setReason] = useState<JobReportReason>("MISLEADING");
  const [details, setDetails] = useState("");

  const submit = useMutation({
    mutationFn: () =>
      jobService.reportJob(jobId, {
        reason,
        details: details.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success("Report submitted", {
        description: "Thank you. Our moderation team will review this job.",
      });
      setDetails("");
      onClose();
    },
    onError: (err) => {
      toast.error("Could not submit report", {
        description: getErrorMessage(err),
      });
    },
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={() => !submit.isPending && onClose()}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs animate-in fade-in"
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-in zoom-in-95 duration-150">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Flag className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Report Job</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Flagging <strong>{jobTitle}</strong> for admin review.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submit.isPending}
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit.mutate();
          }}
          className="space-y-4 p-5"
        >
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Reason <span className="text-rose-500">*</span>
            </label>
            <CustomDropdown
              value={reason}
              onChange={(v) => setReason(v as JobReportReason)}
              options={REASON_OPTIONS}
              buttonClassName="h-10"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Additional Details (Optional)
            </label>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="Explain what looks wrong with this job posting..."
              className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={submit.isPending}
              onClick={onClose}
              className="h-9 cursor-pointer rounded-xl px-4 text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={submit.isPending}
              className="h-9 cursor-pointer rounded-xl bg-rose-600 px-4 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
            >
              {submit.isPending && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              Submit Report
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
