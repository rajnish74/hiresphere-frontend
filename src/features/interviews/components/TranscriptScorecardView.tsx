import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Tag,
} from "lucide-react";
import type {
  HiringRecommendation,
  InterviewTranscriptSummary,
} from "@/services/transcriptSummaryService";

interface TranscriptScorecardViewProps {
  summary: InterviewTranscriptSummary;
}

const REC_STYLES: Record<
  HiringRecommendation,
  { label: string; className: string }
> = {
  STRONG_HIRE: {
    label: "Strong Hire",
    className: "bg-emerald-600 text-white",
  },
  HIRE: {
    label: "Hire",
    className: "bg-emerald-100 text-emerald-800 border border-emerald-200",
  },
  LEAN_HIRE: {
    label: "Lean Hire",
    className: "bg-sky-100 text-sky-800 border border-sky-200",
  },
  LEAN_NO_HIRE: {
    label: "Lean No Hire",
    className: "bg-amber-100 text-amber-800 border border-amber-200",
  },
  NO_HIRE: {
    label: "No Hire",
    className: "bg-rose-100 text-rose-800 border border-rose-200",
  },
};

export const TranscriptScorecardView: React.FC<
  TranscriptScorecardViewProps
> = ({ summary }) => {
  const rec = REC_STYLES[summary.recommendation] ?? REC_STYLES.LEAN_HIRE;

  const scores = [
    { label: "Overall", value: summary.overallScore },
    { label: "Technical", value: summary.technicalScore },
    { label: "Communication", value: summary.communicationScore },
    { label: "Problem Solving", value: summary.problemSolvingScore },
  ];

  return (
    <div className="space-y-5">
      {/* Recommendation + Source Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
        <div className="flex items-center gap-2.5">
          <span
            className={`px-3 py-1 rounded-full text-xs font-extrabold tracking-wide ${rec.className}`}
          >
            {rec.label}
          </span>
          <span className="text-[11px] font-semibold text-slate-500 inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            {summary.source === "AI" ? "AI Debrief" : "Saved Fallback"}
          </span>
        </div>
        <span className="text-[11px] text-slate-400">
          Updated {new Date(summary.updatedAt).toLocaleString()}
        </span>
      </div>

      {/* 4 Competency Scores */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {scores.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5"
          >
            <p className="text-[11px] font-semibold text-slate-500">
              {s.label}
            </p>
            <p className="text-lg font-black text-slate-900">
              {s.value}
              <span className="text-xs font-semibold text-slate-400"> /10</span>
            </p>
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  s.value >= 7
                    ? "bg-emerald-500"
                    : s.value >= 5
                      ? "bg-amber-500"
                      : "bg-rose-500"
                }`}
                style={{ width: `${Math.min(100, s.value * 10)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Executive Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1.5">
        <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
          Executive Summary
        </h4>
        <p className="text-sm text-slate-700 leading-relaxed">
          {summary.executiveSummary}
        </p>
      </div>

      {/* Strengths & Concerns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4 space-y-2.5">
          <h4 className="text-xs font-extrabold text-emerald-800 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Key Strengths
          </h4>
          <ul className="space-y-1.5 text-xs text-slate-700">
            {summary.strengths.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4 space-y-2.5">
          <h4 className="text-xs font-extrabold text-amber-800 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Concerns &amp; Risks
          </h4>
          <ul className="space-y-1.5 text-xs text-slate-700">
            {summary.concerns.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-amber-600 font-bold">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Topics Covered */}
      {summary.topicsCovered.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5" /> Topics Covered
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {summary.topicsCovered.map((topic) => (
              <span
                key={topic}
                className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Next-Round Follow-Up Questions */}
      {summary.followUpQuestions.length > 0 && (
        <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-4 space-y-2">
          <h4 className="text-xs font-extrabold text-indigo-900 flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-indigo-600" />
            Recommended Next-Round Follow-Up Questions
          </h4>
          <ol className="space-y-1.5 text-xs text-slate-700 list-decimal list-inside">
            {summary.followUpQuestions.map((q, idx) => (
              <li key={idx} className="leading-relaxed">
                {q}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
};
