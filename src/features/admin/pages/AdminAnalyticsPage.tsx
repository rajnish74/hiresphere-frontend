import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { analyticsService } from "@/services/analyticsService";
import { AnalyticsKpiGrid } from "../components/analytics/AnalyticsKpiGrid";
import { DailyTrafficChart } from "../components/analytics/DailyTrafficChart";
import { FunnelAndBreakdown } from "../components/analytics/FunnelAndBreakdown";

export const AdminAnalyticsPage: React.FC = () => {
  const [rangeDays, setRangeDays] = useState<7 | 14 | 30>(14);

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["admin", "analytics", "overview", rangeDays],
    queryFn: () => analyticsService.getAdminOverview(rangeDays),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            Product Analytics &amp; Traffic
          </h1>
          <p className="text-xs text-slate-500">
            Live unique visitors, returning %, DAU/WAU/MAU stickiness, and
            conversion funnel.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
            {([7, 14, 30] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setRangeDays(d)}
                className={`cursor-pointer rounded-lg px-2.5 py-1 ${
                  rangeDays === d
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {d}d
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>
      </div>

      {isLoading || !data ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      ) : (
        <>
          <AnalyticsKpiGrid data={data} />
          <DailyTrafficChart
            points={data.dailyTrend}
            rangeDays={data.rangeDays}
          />
          <FunnelAndBreakdown
            funnel={data.funnel}
            topPages={data.topPages}
            devices={data.devices}
          />
        </>
      )}
    </div>
  );
};

export default AdminAnalyticsPage;
