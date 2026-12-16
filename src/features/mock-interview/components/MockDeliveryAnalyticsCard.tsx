import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Gauge, Mic, Sparkles } from "lucide-react";
import { mockDeliveryService } from "@/services/mockDeliveryService";

interface Props {
  sessionId: number;
}

const VERDICT_BADGE: Record<string, string> = {
  OPTIMAL: "bg-emerald-50 text-emerald-700 border-emerald-200",
  TOO_BRIEF: "bg-amber-50 text-amber-800 border-amber-200",
  RAMBLING: "bg-rose-50 text-rose-700 border-rose-200",
};

export const MockDeliveryAnalyticsCard: React.FC<Props> = ({ sessionId }) => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["mock-interview", "delivery-analytics", sessionId],
    queryFn: () => mockDeliveryService.getAnalytics(sessionId),
    enabled: sessionId > 0,
  });

  if (isLoading) {
    return <div className="h-32 animate-pulse rounded-2xl bg-slate-100" />;
  }
  if (isError || !data || data.answeredTurns === 0) {
    return null;
  }

  const verdictStyle =
    VERDICT_BADGE[data.concisenessVerdict] ??
    "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Mic className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Delivery &amp; Filler-Word Analytics
            </h3>
            <p className="text-xs text-slate-500">
              Communication confidence, filler density, hedging &amp; pacing
            </p>
          </div>
        </div>

        <span
          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${verdictStyle}`}
        >
          Pacing: {data.concisenessVerdict.replace("_", " ")}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3">
          <p className="text-[11px] font-semibold text-indigo-700">
            Confidence
          </p>
          <p className="mt-1 text-xl font-black text-indigo-950">
            {data.confidenceScore}/100
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-[11px] font-semibold text-slate-500">
            Filler Rate
          </p>
          <p className="mt-1 text-xl font-black text-slate-900">
            {data.fillerRatePct}%
          </p>
          <p className="text-[10px] text-slate-400">
            {data.fillerWordCount} filler(s) · {data.hedgePhraseCount} hedge(s)
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-[11px] font-semibold text-slate-500">Avg Length</p>
          <p className="mt-1 text-xl font-black text-slate-900">
            {data.avgWordsPerAnswer} w
          </p>
          <p className="text-[10px] text-slate-400">
            ~{data.estimatedSpeakingSeconds}s speaking time
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-[11px] font-semibold text-slate-500">
            Impact Signals
          </p>
          <p className="mt-1 text-xl font-black text-slate-900">
            {data.actionVerbCount + data.metricMentionCount}
          </p>
          <p className="text-[10px] text-slate-400">
            {data.actionVerbCount} action verbs · {data.metricMentionCount}{" "}
            metrics
          </p>
        </div>
      </div>

      {data.topFillers.length > 0 && (
        <div>
          <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-slate-500">
            <Gauge className="h-3.5 w-3.5 text-amber-600" />
            Detected Filler Words
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {data.topFillers.map((f) => (
              <span
                key={f.phrase}
                className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900"
              >
                &ldquo;{f.phrase}&rdquo; × {f.count}
              </span>
            ))}
          </div>
        </div>
      )}

      {data.coachingTips.length > 0 && (
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3.5 space-y-1.5">
          <p className="flex items-center gap-1.5 text-xs font-bold text-indigo-900">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            Delivery Coaching Tips
          </p>
          <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
            {data.coachingTips.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
