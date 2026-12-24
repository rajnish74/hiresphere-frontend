import React from "react";
import { Activity, Eye, Repeat, Users } from "lucide-react";
import type { AnalyticsOverviewDto } from "@/services/analyticsService";

interface Props {
  data: AnalyticsOverviewDto;
}

const DeltaPill: React.FC<{ value: number }> = ({ value }) => {
  const positive = value >= 0;
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
        positive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
      }`}
    >
      {positive ? "▲ +" : "▼ "}
      {value}% vs yesterday
    </span>
  );
};

export const AnalyticsKpiGrid: React.FC<Props> = ({ data }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-1.5">
      <div className="flex items-center justify-between text-slate-500">
        <span className="text-xs font-semibold">
          Today&apos;s Unique Visitors
        </span>
        <Users className="h-4 w-4 text-indigo-600" />
      </div>
      <p className="text-2xl font-extrabold text-slate-900">
        {data.todayUniqueVisitors.toLocaleString("en-IN")}
      </p>
      <DeltaPill value={data.visitorsDeltaPct} />
    </div>

    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-1.5">
      <div className="flex items-center justify-between text-slate-500">
        <span className="text-xs font-semibold">Today&apos;s Page Views</span>
        <Eye className="h-4 w-4 text-sky-600" />
      </div>
      <p className="text-2xl font-extrabold text-slate-900">
        {data.todayViews.toLocaleString("en-IN")}
      </p>
      <div className="flex items-center justify-between gap-2">
        <DeltaPill value={data.viewsDeltaPct} />
        <span className="text-[11px] text-slate-500">
          Avg {data.avgDailyViews}/day
        </span>
      </div>
    </div>

    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-1.5">
      <div className="flex items-center justify-between text-slate-500">
        <span className="text-xs font-semibold">New vs Returning</span>
        <Repeat className="h-4 w-4 text-emerald-600" />
      </div>
      <p className="text-lg font-extrabold text-slate-900">
        <span className="text-indigo-700">{data.newVisitorPct}% New</span>
        <span className="mx-1.5 text-slate-300">·</span>
        <span className="text-emerald-700">
          {data.returningVisitorPct}% Ret
        </span>
      </p>
      <p className="text-[11px] text-slate-500">
        {data.newVisitorsToday} new / {data.returningVisitorsToday} returning
        today
      </p>
    </div>

    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-1.5">
      <div className="flex items-center justify-between text-slate-500">
        <span className="text-xs font-semibold">Stickiness (DAU / MAU)</span>
        <Activity className="h-4 w-4 text-violet-600" />
      </div>
      <p className="text-2xl font-extrabold text-slate-900">
        {data.stickinessPct}%
      </p>
      <p className="text-[11px] text-slate-500">
        DAU {data.dau} · WAU {data.wau} · MAU {data.mau}
      </p>
    </div>
  </div>
);
