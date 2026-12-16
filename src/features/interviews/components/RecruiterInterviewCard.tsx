import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Download,
  ExternalLink,
  CheckCircle2,
  Clock,
  XCircle,
  Loader2,
  Video,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { interviewScheduleService } from "@/services/interviewScheduleService";
import {
  formatSlotRange,
  isInterviewExpired,
} from "@/features/interviews/utils/interviewFormat";
import { TranscriptSummaryModal } from "@/features/interviews/components/TranscriptSummaryModal";
import type { InterviewDTO } from "@/types/interviewSchedule";

interface Props {
  interview: InterviewDTO;
  isCancelling: boolean;
  onCancel: (interviewId: number) => void;
}

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  PROPOSED: {
    label: "Awaiting Candidate",
    className: "bg-amber-50 text-amber-700 border-amber-200/80",
  },
  CONFIRMED: {
    label: "Confirmed",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-rose-50 text-rose-700 border-rose-200/80",
  },
};

export const RecruiterInterviewCard: React.FC<Props> = ({
  interview,
  isCancelling,
  onCancel,
}) => {
  const [downloading, setDownloading] = useState(false);
  const [debriefOpen, setDebriefOpen] = useState(false);

  const badge = STATUS_BADGE[interview.status] ?? {
    label: interview.status,
    className: "bg-slate-100 text-slate-700 border-slate-200",
  };
  const isCancelled = interview.status === "CANCELLED";
  const isCompleted = String(interview.status) === "COMPLETED";
  const confirmedSlot = interview.slots.find((s) => s.selected);
  const slotEnded = Boolean(
    interview.status === "CONFIRMED" &&
    confirmedSlot &&
    Date.now() > new Date(confirmedSlot.endsAt).getTime(),
  );
  const isExpired = Boolean(
    interview.status === "CONFIRMED" &&
    confirmedSlot &&
    isInterviewExpired(confirmedSlot.endsAt),
  );

  // Completed or already-ended interviews can NEVER be cancelled
  const isFinished = isCompleted || isExpired || slotEnded;
  const canCancel = !isCancelled && !isFinished;
  const canJoinRoom =
    interview.status === "CONFIRMED" && !isExpired && !isCompleted;
  const canDebrief = interview.status === "CONFIRMED" || isCompleted;

  const handleDownloadIcs = async () => {
    setDownloading(true);
    try {
      await interviewScheduleService.downloadIcs(
        interview.id,
        interview.roundTitle,
      );
      toast.success("Calendar invite (.ics) downloaded");
    } catch {
      toast.error("Could not download calendar invite.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <div
        className={`rounded-2xl border bg-white p-4 space-y-3 shadow-2xs ${
          isCancelled ? "border-rose-100/90 opacity-85" : "border-slate-200/80"
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h5
              className={`text-xs font-bold ${
                isCancelled ? "text-slate-500 line-through" : "text-slate-900"
              }`}
            >
              {interview.roundTitle}
            </h5>
            {!isCancelled && !isFinished && interview.meetingLink && (
              <a
                href={interview.meetingLink}
                target="_blank"
                rel="noreferrer"
                className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-primary-600 hover:underline"
              >
                External meeting link <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
              isFinished && !isCancelled
                ? "bg-slate-100 text-slate-600 border-slate-200"
                : badge.className
            }`}
          >
            {isCompleted
              ? "Completed"
              : isExpired
                ? "Session Ended"
                : badge.label}
          </span>
        </div>

        <div className="space-y-1.5">
          {interview.slots.map((slot) => {
            const isActiveConfirmed = slot.selected && !isCancelled;
            const isCancelledSelected = slot.selected && isCancelled;

            return (
              <div
                key={slot.id}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${
                  isActiveConfirmed
                    ? "border-emerald-200 bg-emerald-50/70 font-semibold text-emerald-900"
                    : isCancelledSelected
                      ? "border-rose-100 bg-rose-50/40 text-slate-500 line-through"
                      : "border-slate-100 bg-slate-50/70 text-slate-500"
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {isActiveConfirmed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : isCancelledSelected ? (
                    <XCircle className="w-3.5 h-3.5 text-rose-400" />
                  ) : (
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  {formatSlotRange(slot.startsAt, slot.endsAt)}
                </span>

                {isActiveConfirmed && (
                  <span className="text-[10px] font-bold uppercase text-emerald-700">
                    {isFinished ? "Completed" : "Confirmed"}
                  </span>
                )}
                {isCancelledSelected && (
                  <span className="text-[10px] font-semibold text-rose-500 no-underline">
                    Cancelled
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {interview.notes && (
          <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
            {interview.notes}
          </p>
        )}

        {!isCancelled && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2 flex-wrap">
              {canJoinRoom && (
                <>
                  <Link
                    to={`/interview-room/${interview.id}`}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-primary-600 text-xs font-semibold text-white hover:bg-primary-700 transition-colors"
                  >
                    <Video className="w-3.5 h-3.5" />
                    Join Live Room
                  </Link>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleDownloadIcs}
                    disabled={downloading}
                    className="h-8 rounded-lg px-3 text-xs cursor-pointer"
                  >
                    {downloading ? (
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5 mr-1.5" />
                    )}
                    .ics Invite
                  </Button>
                </>
              )}

              {canDebrief && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setDebriefOpen(true)}
                  className="h-8 rounded-lg px-3 text-xs font-semibold text-indigo-700 border-indigo-200 hover:bg-indigo-50 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                  AI Debrief
                </Button>
              )}
            </div>

            {canCancel && (
              <button
                type="button"
                onClick={() => onCancel(interview.id)}
                disabled={isCancelling}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5" />
                Cancel
              </button>
            )}
          </div>
        )}
      </div>

      {debriefOpen && (
        <TranscriptSummaryModal
          interviewId={interview.id}
          candidateName={interview.candidateName}
          roundTitle={interview.roundTitle}
          jobTitle={interview.jobTitle}
          onClose={() => setDebriefOpen(false)}
        />
      )}
    </>
  );
};
