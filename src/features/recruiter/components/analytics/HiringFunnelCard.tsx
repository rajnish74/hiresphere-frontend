import React from "react";
import { Filter } from "lucide-react";
import type { FunnelStageDTO } from "@/types/recruiterAnalytics";

interface Props {
  stages: FunnelStageDTO[];
}

const STAGE_BAR_COLORS: Record<string, string> = {
  APPLIED: "bg-slate-700",
  SHORTLISTED: "bg-primary-600",
  INTERVIEW: "bg-violet-600",
  OFFER: "bg-amber-500",
  HIRED: "bg-emerald-600",
};

export const HiringFunnelCard: React.FC<Props> = ({ stages }) => {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-4 shadow-2xs">
      <div>
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
          <Filter className="w-4 h-4 text-primary-600" />
          Hiring Conversion Funnel
        </h3>
        <p className="text-[11px] text-slate-500 mt-0.5">
          Cumulative candidate progression across all company openings
        </p>
      </div>

      <div className="space-y-3.5 pt-1">
        {stages.map((st) => {
          const barColor = STAGE_BAR_COLORS[st.stage] ?? "bg-primary-600";
          const widthPct = Math.max(st.count > 0 ? 6 : 0, st.conversionPct);

          return (
            <div key={st.stage} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">{st.label}</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">{st.count}</span>
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 min-w-[46px] text-center">
                    {st.conversionPct}%
                  </span>
                </div>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
