import React from "react";
import { CheckCircle2, Clock, Play } from "lucide-react";
import type { HiredCandidateOnboardingRow } from "@/services/onboardingService";

interface HiredCandidateListProps {
  rows: HiredCandidateOnboardingRow[];
  selectedAppId: number | null;
  busy: boolean;
  onSelect: (applicationId: number) => void;
  onStart: (applicationId: number) => void;
}

export const HiredCandidateList: React.FC<HiredCandidateListProps> = ({
  rows,
  selectedAppId,
  busy,
  onSelect,
  onStart,
}) => {
  return (
    <div className="space-y-3">
      {rows.map((row) => {
        const isSelected = selectedAppId === row.applicationId;
        return (
          <div
            key={row.applicationId}
            onClick={() => onSelect(row.applicationId)}
            className={`cursor-pointer rounded-xl border p-4 transition-all ${
              isSelected
                ? "border-indigo-500 bg-indigo-50/40 ring-1 ring-indigo-500"
                : "border-slate-200 bg-white hover:border-slate-300"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="truncate font-semibold text-slate-900">
                  {row.candidateName}
                </div>
                <div className="truncate text-xs text-slate-500">
                  {row.jobTitle}
                </div>
              </div>
              {row.plan ? (
                row.plan.status === "COMPLETED" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" /> Ready
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                    <Clock className="h-3 w-3" /> {row.plan.progressPercent}%
                  </span>
                )
              ) : (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                  Not Started
                </span>
              )}
            </div>

            {row.plan ? (
              <div className="mt-3">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{ width: `${row.plan.progressPercent}%` }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
                  <span>
                    {row.plan.completedTasks}/{row.plan.totalTasks} tasks
                  </span>
                  {row.plan.startDate && (
                    <span>Joins {row.plan.startDate}</span>
                  )}
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={(e) => {
                  e.stopPropagation();
                  onStart(row.applicationId);
                }}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" /> Start Onboarding
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};
