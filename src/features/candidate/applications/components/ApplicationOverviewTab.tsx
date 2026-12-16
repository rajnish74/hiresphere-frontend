import React, { useMemo } from "react";
import { FileText } from "lucide-react";
import { formatDate, formatDateTime, timeAgo } from "@/lib/format";
import { formatINR } from "@/features/jobs/components/apply/types";
import { CandidateInterviewCard } from "@/features/interviews/components/CandidateInterviewCard";
import { CandidateScreeningCard } from "@/features/screening/components/CandidateScreeningCard";
import { STATUS_META, type ApplicationDetailDTO } from "../types";
import { StatusPill } from "./StatusPill";
import { CandidateOfferCard } from "../../components/CandidateOfferCard";
import { CandidateRejectionFeedbackCard } from "../../components/CandidateRejectionFeedbackCard";
import { CandidateWorkSampleCard } from "@/services/components/CandidateWorkSampleCard";
import { CandidateBehavioralCard } from "@/features/behavioral/components/CandidateBehavioralCard";

interface Props {
  detail: ApplicationDetailDTO;
}

function buildTimeline(d: ApplicationDetailDTO) {
  const events = [...d.timeline].sort(
    (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime(),
  );
  const startsWithApplied = events[0]?.to === "APPLIED";
  return startsWithApplied
    ? events.map((e) => ({ status: e.to, at: e.at, note: e.note }))
    : [
        { status: "APPLIED" as const, at: d.appliedAt, note: null },
        ...events.map((e) => ({ status: e.to, at: e.at, note: e.note })),
      ];
}

const isSystemNote = (note: string) => /^fast-tracked to/i.test(note.trim());

const DetailRow: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <div className="flex items-start justify-between gap-4 py-2.5">
    <dt className="text-slate-400">{label}</dt>
    <dd className="min-w-0 break-words text-right font-semibold text-slate-800">
      {children}
    </dd>
  </div>
);

export const ApplicationOverviewTab: React.FC<Props> = ({ detail: d }) => {
  const timeline = useMemo(() => buildTimeline(d), [d]);

  return (
    <>
      <section className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
        <div className="flex items-center justify-between gap-3">
          <StatusPill status={d.status} />
          <span className="text-[11px] text-slate-400">
            Updated {timeAgo(d.updatedAt)}
          </span>
        </div>
        <p className="text-xs leading-relaxed text-slate-600">
          {STATUS_META[d.status].hint}
        </p>
      </section>

      <CandidateOfferCard applicationId={d.id} />
      <CandidateRejectionFeedbackCard applicationId={d.id} status={d.status} />

      <CandidateScreeningCard key={`oa-${d.id}`} applicationId={d.id} />
      <CandidateWorkSampleCard key={`ws-${d.id}`} applicationId={d.id} />
      <CandidateBehavioralCard key={`beh-${d.id}`} applicationId={d.id} />
      <CandidateInterviewCard key={`iv-${d.id}`} applicationId={d.id} />

      <section>
        <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
          Timeline
        </h3>
        <ol className="relative space-y-5 border-l-2 border-slate-100 pl-5">
          {timeline.map((e, i) => {
            const current = i === timeline.length - 1;
            return (
              <li key={`${e.status}-${e.at}-${i}`} className="relative">
                <span
                  className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full ring-4 ring-white ${current ? STATUS_META[e.status].dot : "bg-slate-300"}`}
                />
                <div className="flex items-baseline justify-between gap-3">
                  <p
                    className={`text-xs ${current ? "font-bold text-slate-900" : "font-semibold text-slate-600"}`}
                  >
                    {e.status === "APPLIED"
                      ? "Application submitted"
                      : STATUS_META[e.status].label}
                  </p>
                  <span className="shrink-0 text-[10px] font-medium text-slate-400">
                    {formatDateTime(e.at)}
                  </span>
                </div>
                {e.note && !isSystemNote(e.note) && (
                  <p className="mt-1 rounded-lg bg-slate-50 px-3 py-2 text-xs italic leading-relaxed text-slate-600">
                    &ldquo;{e.note}&rdquo;
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section>
        <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-400">
          What you sent
        </h3>
        <dl className="divide-y divide-slate-100 text-xs">
          <DetailRow label="Applied on">{formatDate(d.appliedAt)}</DetailRow>
          <DetailRow label="Resume">
            {d.resumeName ? (
              <span className="inline-flex items-center gap-1.5 text-primary-700">
                <FileText className="h-3.5 w-3.5 shrink-0" /> {d.resumeName}
              </span>
            ) : (
              "Not available"
            )}
          </DetailRow>
          <DetailRow label="Phone">{d.phone || "Not specified"}</DetailRow>
          <DetailRow label="Location">
            {d.currentLocation || "Not specified"}
          </DetailRow>
          <DetailRow label="Expected CTC">
            {d.expectedSalary
              ? `${formatINR(d.expectedSalary)} / year`
              : "Not specified"}
          </DetailRow>
          <DetailRow label="Available from">
            {d.availableFrom ? formatDate(d.availableFrom) : "Not specified"}
          </DetailRow>
        </dl>
        {d.coverLetter && (
          <div className="mt-3 space-y-1.5">
            <p className="text-[11px] font-semibold text-slate-400">
              Your message
            </p>
            <p className="whitespace-pre-wrap rounded-xl bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-700">
              {d.coverLetter}
            </p>
          </div>
        )}
      </section>
    </>
  );
};
