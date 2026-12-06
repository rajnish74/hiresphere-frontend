import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  ShieldAlert,
  ShieldCheck,
  ArrowRight,
  Radio,
  Loader2,
} from "lucide-react";
import { apiClient } from "@/services/apiClient";

interface RiskAlert {
  severity: "HIGH" | "MEDIUM" | "LOW" | string;
  category: string;
  title: string;
  detail: string;
  actionPath: string;
}

interface RiskReportResponse {
  status: string;
  scannedAt: string;
  alerts: RiskAlert[];
}

interface RedisStatusResponse {
  enabled: boolean;
  connected: boolean;
  pingMs: number;
  sseMode: string;
}

const SEVERITY_STYLE: Record<string, string> = {
  HIGH: "bg-rose-50 text-rose-700 border-rose-200",
  MEDIUM: "bg-amber-50 text-amber-700 border-amber-200",
  LOW: "bg-blue-50 text-blue-700 border-blue-200",
};

export const AdminRiskAlertsCard: React.FC = () => {
  const { data: risk, isLoading } = useQuery({
    queryKey: ["admin", "risk-alerts"],
    queryFn: async () => {
      const res = await apiClient.get<{ data: RiskReportResponse }>(
        "/admin/risk-alerts",
      );
      return res.data.data;
    },
  });

  const { data: redis } = useQuery({
    queryKey: ["admin", "redis-status"],
    queryFn: async () => {
      const res = await apiClient.get<{ data: RedisStatusResponse }>(
        "/admin/system/redis-status",
      );
      return res.data.data;
    },
  });

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 flex items-center gap-2 text-xs text-slate-400">
        <Loader2 className="w-4 h-4 animate-spin text-primary-600" />
        Running platform trust & anomaly scan...
      </div>
    );
  }

  const alerts = risk?.alerts ?? [];

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-4 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {alerts.length > 0 ? (
            <ShieldAlert className="w-4 h-4 text-rose-600" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          )}
          <h3 className="text-sm font-bold text-slate-900">
            Automated Trust & Risk Monitor
          </h3>
        </div>

        {/* Live Redis Pub/Sub Cluster Health Pill */}
        {redis && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
              redis.connected
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-slate-100 text-slate-600 border-slate-200"
            }`}
          >
            <Radio className="w-3 h-3" />
            {redis.connected
              ? `Redis Pub/Sub · ${redis.pingMs}ms`
              : "SSE: Local Mode"}
          </span>
        )}
      </div>

      {alerts.length === 0 ? (
        <div className="rounded-xl bg-emerald-50/60 border border-emerald-200/70 px-4 py-3 text-xs text-emerald-900 font-medium">
          All automated checks passed — no job-spam bursts, salary outliers, or
          unresolved high-risk reports detected.
        </div>
      ) : (
        <div className="space-y-2.5">
          {alerts.map((a, idx) => (
            <div
              key={`${a.category}-${idx}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase ${
                      SEVERITY_STYLE[a.severity] ??
                      "bg-slate-100 text-slate-600 border-slate-200"
                    }`}
                  >
                    {a.severity}
                  </span>
                  <p className="text-xs font-bold text-slate-900">{a.title}</p>
                </div>
                <p className="text-[11px] text-slate-500">{a.detail}</p>
              </div>

              <Link
                to={a.actionPath}
                className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-primary-300 hover:text-primary-700 shrink-0"
              >
                Review <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
