import React, { useState } from "react";
import { TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/Card";
import {
  formatLpa,
  type SalarySummary,
} from "@/services/salaryInsightsService";

interface Props {
  summary: SalarySummary;
}

export const SalaryPercentileBar: React.FC<Props> = ({ summary }) => {
  const [targetLpa, setTargetLpa] = useState("");
  const targetAnnual =
    Number(targetLpa) > 0 ? Number(targetLpa) * 100_000 : null;

  const getBenchmark = () => {
    if (!targetAnnual) return null;
    if (targetAnnual < summary.p25Annual) {
      return {
        label: "Below Market P25 — you may have room to negotiate higher.",
        tone: "bg-amber-50 text-amber-800 border-amber-200",
      };
    }
    if (targetAnnual <= summary.p75Annual) {
      return {
        label: "Right in the Market Sweet Spot (P25 – P75).",
        tone: "bg-emerald-50 text-emerald-800 border-emerald-200",
      };
    }
    return {
      label: "Top Quartile (Above P75) — target senior/high-growth roles.",
      tone: "bg-indigo-50 text-indigo-800 border-indigo-200",
    };
  };

  const benchmark = getBenchmark();
  const stats = [
    {
      label: "25th Percentile (P25)",
      value: formatLpa(summary.p25Annual),
      accent: "text-slate-800",
    },
    {
      label: "Market Median (P50)",
      value: formatLpa(summary.medianAnnual),
      accent: "text-primary-600",
    },
    {
      label: "75th Percentile (P75)",
      value: formatLpa(summary.p75Annual),
      accent: "text-emerald-600",
    },
    {
      label: "Range (Min – Max)",
      value: `${formatLpa(summary.minAnnual)} – ${formatLpa(summary.maxAnnual)}`,
      accent: "text-slate-700",
    },
  ];

  return (
    <Card className="space-y-5 p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <TrendingUp className="h-4 w-4 text-primary-600" />
            Market Compensation Percentiles
          </h2>
          <p className="text-xs text-slate-500">
            Based on {summary.sampleSize} published job
            {summary.sampleSize === 1 ? "" : "s"} with disclosed pay
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label
            className="text-xs font-semibold text-slate-600"
            htmlFor="ctc-input"
          >
            Compare your CTC (LPA):
          </label>
          <input
            id="ctc-input"
            type="number"
            min={0}
            step={0.5}
            placeholder="e.g. 12"
            value={targetLpa}
            onChange={(e) => setTargetLpa(e.target.value)}
            className="h-9 w-24 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-900 focus:border-primary-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
          >
            <p className="text-[11px] font-semibold text-slate-500">
              {s.label}
            </p>
            <p className={`mt-1 text-lg font-extrabold ${s.accent}`}>
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {benchmark && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-semibold ${benchmark.tone}`}
        >
          {benchmark.label}
        </div>
      )}
    </Card>
  );
};
