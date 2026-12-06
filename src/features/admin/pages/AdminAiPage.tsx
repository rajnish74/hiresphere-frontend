import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PageLoader } from "@/components/common/states";
import { adminService } from "@/services/adminService";
import { queryKeys } from "@/lib/queryKeys";
import { AiHealthMetricsRow } from "../components/ai/AiHealthMetricsRow";
import { AiSkillsPlaygroundCard } from "../components/ai/AiSkillsPlaygroundCard";

const DAY_OPTIONS = [7, 30, 90] as const;

export const AdminAiPage: React.FC = () => {
  const qc = useQueryClient();
  const [days, setDays] = useState<number>(7);

  const statusQ = useQuery({
    queryKey: queryKeys.admin.aiStatus,
    queryFn: adminService.getAiStatus,
    select: (res) => res.data,
  });
  const healthQ = useQuery({
    queryKey: queryKeys.admin.aiHealth,
    queryFn: adminService.getAiHealth,
    select: (res) => res.data,
  });
  const metricsQ = useQuery({
    queryKey: queryKeys.admin.aiMetrics,
    queryFn: adminService.getAiMetrics,
    select: (res) => res.data,
  });
  const usageQ = useQuery({
    queryKey: queryKeys.admin.aiUsage(days),
    queryFn: () => adminService.getAiUsage(days),
    select: (res) => res.data,
  });

  const refreshAll = () => {
    qc.invalidateQueries({ queryKey: ["admin", "ai"] });
  };

  if (statusQ.isLoading || healthQ.isLoading) {
    return <PageLoader label="Loading AI telemetry..." />;
  }

  const usage = usageQ.data;
  const budgetPct =
    usage && usage.globalDailyLimit > 0
      ? Math.min(
          100,
          Math.round((usage.tokensToday / usage.globalDailyLimit) * 100),
        )
      : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            AI Operations & Telemetry
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Monitor Gemini provider health, circuit breaker state, daily token
            budget, and feature costs.
          </p>
        </div>

        <Button
          size="sm"
          variant="outline"
          onClick={refreshAll}
          className="h-9 cursor-pointer rounded-xl px-3.5 text-xs font-semibold"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </Button>
      </div>

      <AiHealthMetricsRow
        status={statusQ.data}
        health={healthQ.data}
        metrics={metricsQ.data}
        onPingSuccess={refreshAll}
      />

      {/* Global Budget & Feature Usage Table */}
      <Card className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1.5">
            <h2 className="text-sm font-bold text-slate-900">
              Usage by Feature
            </h2>
            {usage && (
              <>
                <p className="text-xs text-slate-500">
                  Today: {usage.tokensToday.toLocaleString()} /{" "}
                  {usage.globalDailyLimit.toLocaleString()} global daily tokens
                  ({budgetPct}%)
                </p>
                <div className="h-1.5 w-56 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${
                      budgetPct >= 85
                        ? "bg-rose-500"
                        : budgetPct >= 60
                          ? "bg-amber-500"
                          : "bg-primary-600"
                    }`}
                    style={{ width: `${Math.max(budgetPct, 2)}%` }}
                  />
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {DAY_OPTIONS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-bold ${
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

        {usage && usage.byFeature.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-2.5">Feature</th>
                  <th className="px-4 py-2.5">Calls</th>
                  <th className="px-4 py-2.5">OK</th>
                  <th className="px-4 py-2.5">Cached</th>
                  <th className="px-4 py-2.5">Failed</th>
                  <th className="px-4 py-2.5 text-right">Tokens</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usage.byFeature.map((f) => (
                  <tr key={f.feature}>
                    <td className="px-4 py-3 font-bold text-slate-800">
                      {f.feature}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{f.calls}</td>
                    <td className="px-4 py-3 font-semibold text-emerald-700">
                      {f.ok}
                    </td>
                    <td className="px-4 py-3 font-semibold text-primary-600">
                      {f.cached}
                    </td>
                    <td className="px-4 py-3 font-semibold text-rose-600">
                      {f.failed}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                      {f.tokens.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-400">
            No AI calls recorded in the last {days} days.
          </p>
        )}
      </Card>

      <AiSkillsPlaygroundCard onSuccess={refreshAll} />
    </div>
  );
};
