import React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { getErrorMessage } from "@/lib/errors";
import type { MatchExplanation } from "@/types/ai";
import { formatDegradedReason } from "@/features/ai/utils/matchFormat";

interface MatchExplanationPanelProps {
  explanation: MatchExplanation;
  isAiLoading: boolean;
  aiError: unknown;
  onExplainWithAi: () => void;
  onRetryAi: () => void;
}

export const MatchExplanationPanel: React.FC<MatchExplanationPanelProps> = ({
  explanation,
  isAiLoading,
  aiError,
  onExplainWithAi,
  onRetryAi,
}) => {
  const isAiExplained = explanation.source === "AI";
  const hasError = Boolean(aiError) && !isAiLoading;

  return (
    <div className="space-y-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
              isAiExplained
                ? "border-primary-200 bg-primary-50 text-primary-700"
                : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            <Sparkles className="h-3 w-3" />
            {isAiExplained ? "AI Explanation" : "Quick Breakdown"}
          </span>

          {explanation.cached && (
            <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-500">
              Cached
            </span>
          )}
        </div>

        {!isAiExplained && (
          <Button
            type="button"
            size="sm"
            variant="primary"
            disabled={isAiLoading}
            onClick={onExplainWithAi}
            className="h-8 cursor-pointer rounded-xl px-3.5 text-xs font-semibold disabled:opacity-60"
          >
            {isAiLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Explaining...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Explain with AI
              </>
            )}
          </Button>
        )}
      </div>

      {!isAiExplained && !isAiLoading && !hasError && (
        <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
          AI only sees skill names, years of experience, and cities — never your
          resume.
        </p>
      )}

      {isAiLoading && (
        <div className="flex items-center gap-2.5 rounded-xl border border-primary-100 bg-primary-50/50 px-3.5 py-2.5 text-xs text-primary-700">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
          <span>
            Generating personalized strengths, gaps, and application tip...
          </span>
        </div>
      )}

      {hasError && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {getErrorMessage(
              aiError,
              "Could not generate AI explanation right now.",
            )}
          </span>
          <button
            type="button"
            onClick={onRetryAi}
            className="inline-flex cursor-pointer items-center gap-1 font-semibold underline hover:text-rose-800"
          >
            <RefreshCw className="h-3 w-3" /> Retry
          </button>
        </div>
      )}

      {explanation.degraded && explanation.degradedReason && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-700">
          {formatDegradedReason(explanation.degradedReason)}
        </p>
      )}

      {explanation.summary && (
        <p className="text-xs leading-relaxed text-slate-700">
          {explanation.summary}
        </p>
      )}

      {(explanation.strengths.length > 0 || explanation.gaps.length > 0) && (
        <div
          className={`grid grid-cols-1 gap-3 ${
            explanation.strengths.length > 0 && explanation.gaps.length > 0
              ? "sm:grid-cols-2"
              : ""
          }`}
        >
          {explanation.strengths.length > 0 && (
            <div className="space-y-1.5 rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Strengths
              </p>
              <ul className="space-y-1">
                {explanation.strengths.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-1.5 text-xs text-slate-700"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {explanation.gaps.length > 0 && (
            <div className="space-y-1.5 rounded-xl border border-amber-200/70 bg-amber-50/40 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                Gaps to Watch
              </p>
              <ul className="space-y-1">
                {explanation.gaps.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-1.5 text-xs text-slate-700"
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {explanation.tip && (
        <div className="flex items-start gap-2.5 rounded-xl border border-primary-200/70 bg-primary-50/60 px-3.5 py-2.5 text-xs text-primary-900">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" />
          <p className="leading-relaxed">
            <span className="font-semibold">Tip: </span>
            {explanation.tip}
          </p>
        </div>
      )}
    </div>
  );
};
