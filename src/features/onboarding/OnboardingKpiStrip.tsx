import React from "react";
import type { HiredCandidateOnboardingRow } from "@/services/onboardingService";

interface OnboardingKpiStripProps {
  rows: HiredCandidateOnboardingRow[];
}

export const OnboardingKpiStrip: React.FC<OnboardingKpiStripProps> = ({
  rows,
}) => {
  const totalHires = rows.length;
  const inProgressCount = rows.filter(
    (r) => r.plan?.status === "IN_PROGRESS",
  ).length;
  const readyCount = rows.filter((r) => r.plan?.status === "COMPLETED").length;
  const awaitingStartCount = rows.filter((r) => !r.plan).length;

  const stats = [
    { label: "Total Hires", value: totalHires, tone: "text-slate-900" },
    { label: "In Progress", value: inProgressCount, tone: "text-indigo-600" },
    { label: "100% Day-1 Ready", value: readyCount, tone: "text-emerald-600" },
    {
      label: "Awaiting Start",
      value: awaitingStartCount,
      tone: "text-amber-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((s) => (
        <div
          key={s.label}
          className="rounded-xl border border-slate-200 bg-white p-4"
        >
          <div className="text-xs font-medium text-slate-500">{s.label}</div>
          <div className={`mt-1 text-2xl font-bold ${s.tone}`}>{s.value}</div>
        </div>
      ))}
    </div>
  );
};
