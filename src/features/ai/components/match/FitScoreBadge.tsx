import React from "react";
import type { FitLabel } from "@/types/ai";
import { FIT_STYLES } from "@/features/ai/utils/matchFormat";

interface FitScoreBadgeProps {
  score: number | null;
  label: FitLabel;
}

export const FitScoreBadge: React.FC<FitScoreBadgeProps> = ({
  score,
  label,
}) => {
  const fit = FIT_STYLES[label] ?? FIT_STYLES.UNKNOWN;

  return (
    <div className="flex items-center gap-3.5">
      <div
        className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl border-2 ${fit.ring}`}
      >
        <span
          className={`text-sm font-extrabold leading-none ${fit.scoreText}`}
        >
          {score !== null ? `${score}%` : "—"}
        </span>
        <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wide text-slate-400">
          Fit
        </span>
      </div>

      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-bold text-slate-900">
            Your Job Fit Analysis
          </h2>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${fit.pill}`}
          >
            {fit.label}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-slate-500">
          Calculated from your profile skills, experience, and location.
        </p>
      </div>
    </div>
  );
};
