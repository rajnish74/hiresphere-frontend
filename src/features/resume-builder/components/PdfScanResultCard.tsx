import React from "react";
import {
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  Wand2,
  Info,
} from "lucide-react";
import { formatDegradedReason } from "@/features/ai/utils/matchFormat";
import type { ResumeAtsScanResponse } from "@/types/resumeAts";

interface Props {
  result: ResumeAtsScanResponse;
}

export const PdfScanResultCard: React.FC<Props> = ({ result }) => {
  const scoreBadge =
    result.atsScore >= 80
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : result.atsScore >= 55
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : "bg-rose-50 text-rose-700 border-rose-200";

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-5 shadow-2xs">
      {/* Top Score Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3.5">
          <div
            className={`w-14 h-14 rounded-2xl border flex flex-col items-center justify-center shrink-0 ${scoreBadge}`}
          >
            <span className="text-lg font-extrabold leading-none">
              {result.atsScore}
            </span>
            <span className="text-[9px] font-bold uppercase opacity-80">
              ATS
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-slate-900">
                {result.fileName}
              </h3>
              <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-[10px] font-semibold text-primary-700 inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                {result.source === "AI" ? "Gemini AI Review" : "Standard Check"}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {result.grade} · {result.pages} page{result.pages > 1 ? "s" : ""}{" "}
              · {result.wordCount} words
              {result.targetJobTitle
                ? ` · Target: ${result.targetJobTitle}`
                : ""}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50/70 border border-emerald-200/70 px-3 py-1.5 text-[11px] font-semibold text-emerald-800">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          {result.redactedPiiCount} PII item
          {result.redactedPiiCount === 1 ? "" : "s"} redacted
        </span>
      </div>

      {result.degradedReason && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-xs text-amber-800">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <span>{formatDegradedReason(result.degradedReason)}</span>
        </div>
      )}

      {/* AI Verdict Summary */}
      <p className="rounded-xl bg-slate-50 border border-slate-100 px-4 py-3 text-xs leading-relaxed text-slate-700 font-medium">
        {result.summary}
      </p>

      {/* Pillar Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {result.pillars.map((p) => {
          const pct = Math.round((p.score / p.max) * 100);
          return (
            <div
              key={p.label}
              className="rounded-xl border border-slate-100 bg-slate-50/50 p-3 space-y-1.5"
            >
              <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                <span>{p.label}</span>
                <span>
                  {p.score}/{p.max}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-200/70 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    pct >= 80
                      ? "bg-emerald-500"
                      : pct >= 50
                        ? "bg-amber-500"
                        : "bg-rose-500"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Job Keywords (if target job chosen) */}
      {(result.matchedKeywords.length > 0 ||
        result.missingKeywords.length > 0) && (
        <div className="rounded-xl border border-slate-200/70 p-3.5 space-y-2">
          <p className="text-[11px] font-bold text-slate-800">
            Target Role Keyword Coverage ({result.matchedKeywords.length}/
            {result.matchedKeywords.length + result.missingKeywords.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {result.matchedKeywords.map((kw) => (
              <span
                key={`m-${kw}`}
                className="rounded-md bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 text-[11px] font-semibold text-emerald-700"
              >
                ✓ {kw}
              </span>
            ))}
            {result.missingKeywords.map((kw) => (
              <span
                key={`g-${kw}`}
                className="rounded-md bg-rose-50 border border-rose-200/70 px-2 py-0.5 text-[11px] font-semibold text-rose-700"
              >
                Missing: {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Strengths vs Critical Issues */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-4 space-y-2">
          <h4 className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            What&apos;s Working Well
          </h4>
          <ul className="space-y-1.5 text-xs text-emerald-950/80 leading-relaxed">
            {result.strengths.map((s, i) => (
              <li key={i}>• {s}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-rose-200/70 bg-rose-50/40 p-4 space-y-2">
          <h4 className="text-xs font-bold text-rose-900 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            Issues Hurting ATS Score
          </h4>
          <ul className="space-y-1.5 text-xs text-rose-950/80 leading-relaxed">
            {result.criticalIssues.map((c, i) => (
              <li key={i}>• {c}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Exact Rewrite Suggestions */}
      {result.rewriteSuggestions.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
            <Wand2 className="w-4 h-4 text-primary-600" />
            Recommended Improvements
          </h4>
          <div className="space-y-2.5">
            {result.rewriteSuggestions.map((item, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 space-y-1"
              >
                <span className="inline-block rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-bold uppercase text-primary-700">
                  {item.section}
                </span>
                <p className="text-xs font-semibold text-slate-800 pt-1">
                  {item.issue}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.suggestion}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
