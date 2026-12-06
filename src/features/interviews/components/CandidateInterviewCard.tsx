import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  Clock,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { interviewScheduleService } from "@/services/interviewScheduleService";
import {
  useCandidateInterviews,
  useConfirmInterviewSlot,
} from "@/features/interviews/hooks/useInterviewSchedule";
import {
  formatSlotRange,
  isInterviewExpired,
} from "@/features/interviews/utils/interviewFormat";

interface Props {
  applicationId: number;
}

export const CandidateInterviewCard: React.FC<Props> = ({ applicationId }) => {
  const { data: interviews = [], isLoading } =
    useCandidateInterviews(applicationId);
  const confirmMutation = useConfirmInterviewSlot(applicationId);
  const [selectedByInterview, setSelectedByInterview] = useState<
    Record<number, number>
  >({});
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  if (isLoading || interviews.length === 0) return null;

  const handleDownloadIcs = async (interviewId: number, title: string) => {
    setDownloadingId(interviewId);
    try {
      await interviewScheduleService.downloadIcs(interviewId, title);
      toast.success("Calendar invite (.ics) downloaded");
    } catch {
      toast.error("Could not download calendar invite.");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <section className="space-y-3">
      {interviews.map((iv) => {
        const chosenSlotId = selectedByInterview[iv.id] ?? null;
        const confirmedSlot = iv.slots.find((s) => s.selected);
        const isExpired = Boolean(
          iv.status === "CONFIRMED" &&
          confirmedSlot &&
          isInterviewExpired(confirmedSlot.endsAt),
        );

        return (
          <div
            key={iv.id}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-3 shadow-2xs"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary-600" />
                <h3 className="text-xs font-bold text-slate-900">
                  {iv.roundTitle}
                </h3>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                  isExpired
                    ? "bg-slate-100 text-slate-600"
                    : iv.status === "CONFIRMED"
                      ? "bg-emerald-50 text-emerald-700"
                      : iv.status === "CANCELLED"
                        ? "bg-rose-50 text-rose-700"
                        : "bg-amber-50 text-amber-700"
                }`}
              >
                {isExpired
                  ? "Session Ended"
                  : iv.status === "PROPOSED"
                    ? "Pick a time"
                    : iv.status === "CONFIRMED"
                      ? "Confirmed"
                      : "Cancelled"}
              </span>
            </div>

            {iv.notes && (
              <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600 leading-relaxed">
                {iv.notes}
              </p>
            )}

            {iv.status === "PROPOSED" && (
              <div className="space-y-2.5">
                <p className="text-[11px] text-slate-500">
                  Select a time slot that works best for you:
                </p>
                <div className="space-y-1.5">
                  {iv.slots.map((slot) => {
                    const active = chosenSlotId === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() =>
                          setSelectedByInterview((prev) => ({
                            ...prev,
                            [iv.id]: slot.id,
                          }))
                        }
                        className={`w-full flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs transition-all cursor-pointer ${
                          active
                            ? "border-primary-600 bg-primary-50/70 font-semibold text-primary-900 ring-1 ring-primary-600"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {formatSlotRange(slot.startsAt, slot.endsAt)}
                        </span>
                        {active && (
                          <CheckCircle2 className="w-4 h-4 text-primary-600" />
                        )}
                      </button>
                    );
                  })}
                </div>
                <Button
                  size="sm"
                  disabled={!chosenSlotId || confirmMutation.isPending}
                  onClick={() =>
                    chosenSlotId &&
                    confirmMutation.mutate({
                      interviewId: iv.id,
                      slotId: chosenSlotId,
                    })
                  }
                  className="w-full h-9 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {confirmMutation.isPending ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      Confirming...
                    </>
                  ) : (
                    "Confirm Selected Slot"
                  )}
                </Button>
              </div>
            )}

            {iv.status === "CONFIRMED" && confirmedSlot && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2.5 text-xs font-semibold text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {formatSlotRange(
                      confirmedSlot.startsAt,
                      confirmedSlot.endsAt,
                    )}
                  </span>
                </div>

                {!isExpired && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/interview-room/${iv.id}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl bg-primary-600 text-xs font-semibold text-white hover:bg-primary-700 transition-colors"
                    >
                      <Video className="w-3.5 h-3.5" />
                      Join Live Room
                    </Link>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownloadIcs(iv.id, iv.roundTitle)}
                      disabled={downloadingId === iv.id}
                      className="h-9 rounded-xl px-3 text-xs font-semibold cursor-pointer"
                    >
                      {downloadingId === iv.id ? (
                        <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                      ) : (
                        <Download className="w-3.5 h-3.5 mr-1" />
                      )}
                      .ics
                    </Button>

                    {iv.meetingLink && (
                      <a
                        href={iv.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1 h-9 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Link <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
};
