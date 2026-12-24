import React from "react";
import type { DailyPointDto } from "@/services/analyticsService";

interface Props {
  points: DailyPointDto[];
  rangeDays: number;
}

export const DailyTrafficChart: React.FC<Props> = ({ points, rangeDays }) => {
  const maxVal = Math.max(
    1,
    ...points.map((p) => Math.max(p.views, p.uniqueVisitors)),
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Daily Traffic Trend ({rangeDays} days)
          </h2>
          <p className="text-xs text-slate-500">
            Page views compared with unique visitors per day (IST)
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" />
            Views
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            Unique
          </span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="flex h-48 min-w-[480px] items-end gap-2 border-b border-slate-100 px-1">
          {points.map((pt) => {
            const viewH = Math.max(
              pt.views > 0 ? 6 : 2,
              (pt.views / maxVal) * 100,
            );
            const uniqH = Math.max(
              pt.uniqueVisitors > 0 ? 6 : 2,
              (pt.uniqueVisitors / maxVal) * 100,
            );
            const label = pt.date.slice(5);
            return (
              <div
                key={pt.date}
                className="flex flex-1 flex-col items-center gap-1"
                title={`${pt.date}: ${pt.views} views, ${pt.uniqueVisitors} unique`}
              >
                <div className="flex h-40 w-full items-end justify-center gap-0.5">
                  <div
                    className="w-2.5 rounded-t-sm bg-indigo-500 transition-all"
                    style={{ height: `${viewH}%` }}
                  />
                  <div
                    className="w-2.5 rounded-t-sm bg-emerald-500 transition-all"
                    style={{ height: `${uniqH}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-400">{label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
