import React from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Activity,
  CheckCircle2,
  Cpu,
  Gauge,
  Loader2,
  Send,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { adminService } from "@/services/adminService";
import { getErrorMessage } from "@/lib/errors";
import type {
  AdminAiHealth,
  AdminAiMetrics,
  AdminAiStatus,
} from "@/types/admin";

interface AiHealthMetricsRowProps {
  status?: AdminAiStatus;
  health?: AdminAiHealth;
  metrics?: AdminAiMetrics;
  onPingSuccess: () => void;
}

function formatLatency(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.round(ms)}ms`;
}

export const AiHealthMetricsRow: React.FC<AiHealthMetricsRowProps> = ({
  status,
  health,
  metrics,
  onPingSuccess,
}) => {
  const ping = useMutation({
    mutationFn: adminService.pingAi,
    onSuccess: (res) => {
      const p = res.data;
      toast.success(`AI replied "${p.reply}"`, {
        description: `${p.model} · ${p.totalTokens} tokens · ${formatLatency(p.latencyMs)}`,
      });
      onPingSuccess();
    },
    onError: (err) =>
      toast.error("AI Ping failed", { description: getErrorMessage(err) }),
  });

  const circuitClosed = health?.circuit === "CLOSED";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="space-y-3 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              Provider & Model
            </span>
            <Cpu className="h-4 w-4 text-primary-600" />
          </div>
          <div>
            <p className="text-base font-black text-slate-900">
              {status?.model || "Not configured"}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Provider: {status?.provider ?? "gemini"} · Key{" "}
              {status?.keyConfigured ? "configured" : "missing"}
            </p>
          </div>
        </Card>

        <Card className="space-y-3 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              Circuit Breaker & Bulkhead
            </span>
            <Activity className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <div>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                  circuitClosed
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-amber-200 bg-amber-50 text-amber-700"
                }`}
              >
                <CheckCircle2 className="h-3 w-3" />
                {health?.circuit ?? "UNKNOWN"}
              </span>
              <p className="mt-1.5 text-[11px] text-slate-500">
                {health
                  ? `${health.freeSlots}/${health.concurrencyLimit} free slots · ${health.consecutiveFailures} failures`
                  : "Health unavailable"}
              </p>
            </div>

            <Button
              size="sm"
              variant="outline"
              disabled={ping.isPending}
              onClick={() => ping.mutate()}
              className="h-8 shrink-0 cursor-pointer rounded-xl px-3 text-xs font-bold"
            >
              {ping.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              Ping AI
            </Button>
          </div>
        </Card>

        <Card className="space-y-3 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              Runtime Call Metrics
            </span>
            <Gauge className="h-4 w-4 text-violet-600" />
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-slate-50 p-2">
              <p className="text-[10px] text-slate-400">OK / Cached</p>
              <p className="font-black text-slate-900">
                {(metrics?.ok ?? 0) + (metrics?.cached ?? 0)}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-2">
              <p className="text-[10px] text-slate-400">Failed</p>
              <p className="font-black text-rose-600">
                {(metrics?.failed ?? 0) + (metrics?.refused ?? 0)}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-2">
              <p className="text-[10px] text-slate-400">Avg Latency</p>
              <p className="font-black text-slate-900">
                {formatLatency(metrics?.meanLatencyMs ?? 0)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {ping.data?.data && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs text-emerald-800">
          <Zap className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            Last Ping: <strong>"{ping.data.data.reply}"</strong> ·{" "}
            {formatLatency(ping.data.data.latencyMs)} ·{" "}
            {ping.data.data.totalTokens} tokens ({ping.data.data.model})
          </span>
        </div>
      )}
    </div>
  );
};
