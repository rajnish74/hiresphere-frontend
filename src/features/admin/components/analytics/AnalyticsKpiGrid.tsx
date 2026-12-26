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
      className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${
        positive
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-rose-200 bg-rose-50 text-rose-700"
      }`}
    >
      {positive ? "▲ +" : "▼ "}
      {value}% vs yesterday
    </span>
  );
};

export const AnalyticsKpiGrid: React.FC<Props> = ({ data }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-600">
          Today&apos;s Unique Visitors
        </span>
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Users className="h-4 w-4" />
        </span>
      </div>
      <p className="text-2xl font-black text-slate-900">
        {data.todayUniqueVisitors.toLocaleString("en-IN")}
      </p>
      <DeltaPill value={data.visitorsDeltaPct} />
    </div>

    <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-600">
          Today&apos;s Page Views
        </span>
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
          <Eye className="h-4 w-4" />
        </span>
      </div>
      <p className="text-2xl font-black text-slate-900">
        {data.todayViews.toLocaleString("en-IN")}
      </p>
      <div className="flex items-center justify-between gap-2">
        <DeltaPill value={data.viewsDeltaPct} />
        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
          Avg {data.avgDailyViews}/day
        </span>
      </div>
    </div>

    <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-600">
          New vs Returning
        </span>
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <Repeat className="h-4 w-4" />
        </span>
      </div>
      <p className="text-lg font-black text-slate-900">
        <span className="text-indigo-600">{data.newVisitorPct}% New</span>
        <span className="mx-1.5 text-slate-300">·</span>
        <span className="text-emerald-600">
          {data.returningVisitorPct}% Ret
        </span>
      </p>
      <p className="text-[11px] font-medium text-slate-500">
        {data.newVisitorsToday} new / {data.returningVisitorsToday} returning
        today
      </p>
    </div>

    <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-600">
          Stickiness (DAU / MAU)
        </span>
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          <Activity className="h-4 w-4" />
        </span>
      </div>
      <p className="text-2xl font-black text-violet-700">
        {data.stickinessPct}%
      </p>
      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
        <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-indigo-700">
          DAU {data.dau}
        </span>
        <span className="rounded bg-sky-50 px-1.5 py-0.5 text-sky-700">
          WAU {data.wau}
        </span>
        <span className="rounded bg-violet-50 px-1.5 py-0.5 text-violet-700">
          MAU {data.mau}
        </span>
      </div>
    </div>
  </div>
);
