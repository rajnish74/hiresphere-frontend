import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { adminService } from "@/services/adminService";
import { queryKeys } from "@/lib/queryKeys";

const RANGE_OPTIONS = [7, 14, 30] as const;

function shortDate(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export const PlatformTrendsCard: React.FC = () => {
  const [days, setDays] = useState<number>(14);

  const query = useQuery({
    queryKey: queryKeys.admin.trends(days),
    queryFn: () => adminService.getTrends(days),
    select: (res) => res.data,
  });

  const points = query.data?.points ?? [];
  const totalCandidates = points.reduce((s, p) => s + p.candidates, 0);
  const totalRecruiters = points.reduce((s, p) => s + p.recruiters, 0);
  const totalApps = points.reduce((s, p) => s + p.applications, 0);

  const maxTotal = Math.max(
    1,
    ...points.map((p) => p.candidates + p.recruiters + p.applications),
  );

  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Daily Growth & Hiring Activity
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Last {days} days: <strong>{totalCandidates}</strong> candidates ·{" "}
            <strong>{totalRecruiters}</strong> recruiters ·{" "}
            <strong>{totalApps}</strong> applications
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {RANGE_OPTIONS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                days === d
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-primary-500" /> Candidates
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" /> Recruiters
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-violet-400" /> Applications
        </span>
      </div>

      {/* Bar Chart */}
      {query.isLoading ? (
        <div className="h-36 animate-pulse rounded-xl bg-slate-100" />
      ) : (
        <div className="flex h-36 items-end gap-1.5 rounded-xl border border-slate-100 bg-slate-50/50 px-3 pt-4 pb-2">
          {points.map((p, idx) => {
            const total = p.candidates + p.recruiters + p.applications;
            const heightPct =
              total === 0 ? 4 : Math.max(10, (total / maxTotal) * 100);
            const showLabel =
              idx === 0 ||
              idx === points.length - 1 ||
              (days <= 14 && idx % 3 === 0) ||
              (days > 14 && idx % 6 === 0);

            return (
              <div
                key={p.date}
                title={`${shortDate(p.date)} — ${p.candidates} candidates, ${p.recruiters} recruiters, ${p.applications} applications`}
                className="group flex h-full flex-1 flex-col items-center justify-end gap-1"
              >
                <div
                  className="flex w-full max-w-[26px] flex-col justify-end overflow-hidden rounded-t-md bg-slate-200/70 transition-all group-hover:opacity-85"
                  style={{ height: `${heightPct}%` }}
                >
                  {p.applications > 0 && (
                    <div
                      className="w-full bg-violet-400"
                      style={{ flexGrow: p.applications }}
                    />
                  )}
                  {p.recruiters > 0 && (
                    <div
                      className="w-full bg-emerald-500"
                      style={{ flexGrow: p.recruiters }}
                    />
                  )}
                  {p.candidates > 0 && (
                    <div
                      className="w-full bg-primary-500"
                      style={{ flexGrow: p.candidates }}
                    />
                  )}
                </div>
                <span className="h-3 text-[9px] font-medium text-slate-400">
                  {showLabel ? shortDate(p.date) : ""}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};
