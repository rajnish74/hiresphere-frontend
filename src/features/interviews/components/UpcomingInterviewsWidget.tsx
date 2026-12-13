import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  Download,
  ExternalLink,
  ArrowRight,
  Clock,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { interviewScheduleService } from "@/services/interviewScheduleService";
import {
  useAllRecruiterInterviews,
  useAllCandidateInterviews,
} from "@/features/interviews/hooks/useInterviewSchedule";
import { formatSlotRange } from "@/features/interviews/utils/interviewFormat";

interface Props {
  role: "RECRUITER" | "CANDIDATE";
}

export const UpcomingInterviewsWidget: React.FC<Props> = ({ role }) => {
  const recruiterQuery = useAllRecruiterInterviews(role === "RECRUITER");
  const candidateQuery = useAllCandidateInterviews(role === "CANDIDATE");
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const interviews =
    role === "RECRUITER"
      ? (recruiterQuery.data ?? [])
      : (candidateQuery.data ?? []);

  const now = Date.now();
  const active = interviews
    .filter((iv) => {
      if (iv.status === "CONFIRMED") {
        const chosen = iv.slots.find((s) => s.selected);
        // Hide confirmed interviews whose end time has already passed
        return !chosen || new Date(chosen.endsAt).getTime() > now;
      }
      if (iv.status === "PROPOSED") {
        // Keep proposed interviews only if at least one slot is still in the future
        return (
          iv.slots.length === 0 ||
          iv.slots.some((s) => new Date(s.endsAt).getTime() > now)
        );
      }
      return false;
    })
    .slice(0, 3);

  if (active.length === 0) return null;

  const handleDownloadIcs = async (id: number, title: string) => {
    setDownloadingId(id);
    try {
      await interviewScheduleService.downloadIcs(id, title);
      toast.success("Calendar invite (.ics) downloaded");
    } catch {
      toast.error("Could not download invite.");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-4 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Upcoming Interviews
            </h3>
            <p className="text-[11px] text-slate-500">
              {active.length} active interview{active.length > 1 ? "s" : ""}
            </p>
          </div>
        </div>

        <Link
          to={role === "RECRUITER" ? "/recruiter/interviews" : "/applications"}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-700"
        >
          View all <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="space-y-2.5">
        {active.map((iv) => {
          const confirmedSlot = iv.slots.find((s) => s.selected);
          return (
            <div
              key={iv.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-3"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {iv.roundTitle}
                  </p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      iv.status === "CONFIRMED"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {iv.status === "CONFIRMED"
                      ? "Confirmed"
                      : role === "CANDIDATE"
                        ? "Action needed"
                        : "Awaiting pick"}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 truncate">
                  {role === "RECRUITER"
                    ? `${iv.candidateName} · ${iv.jobTitle}`
                    : iv.jobTitle}
                </p>
                {confirmedSlot && (
                  <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 pt-0.5">
                    <Clock className="w-3 h-3 text-emerald-600" />
                    {formatSlotRange(
                      confirmedSlot.startsAt,
                      confirmedSlot.endsAt,
                    )}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {role === "CANDIDATE" && iv.status === "PROPOSED" && (
                  <Link
                    to={`/applications?open=${iv.applicationId}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-primary-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-primary-700"
                  >
                    Pick a slot <ArrowRight className="w-3 h-3" />
                  </Link>
                )}

                {iv.status === "CONFIRMED" && (
                  <button
                    type="button"
                    onClick={() => handleDownloadIcs(iv.id, iv.roundTitle)}
                    disabled={downloadingId === iv.id}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {downloadingId === iv.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Download className="w-3 h-3" />
                    )}
                    .ics
                  </button>
                )}
                {iv.status === "CONFIRMED" && iv.meetingLink && (
                  <a
                    href={iv.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-primary-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-primary-700"
                  >
                    Join <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
