import React from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { WebhookDelivery } from "@/services/webhookService";

interface WebhookDeliveryLogListProps {
  logs: WebhookDelivery[];
  loading: boolean;
  onRefresh: () => void;
  onRetry: (deliveryId: number) => void;
}

const statusStyle: Record<WebhookDelivery["status"], string> = {
  SUCCESS: "bg-emerald-50 text-emerald-700",
  RETRYING: "bg-amber-50 text-amber-700",
  PENDING: "bg-slate-100 text-slate-600",
  FAILED: "bg-red-50 text-red-700",
};

export const WebhookDeliveryLogList: React.FC<WebhookDeliveryLogListProps> = ({
  logs,
  loading,
  onRefresh,
  onRetry,
}) => {
  return (
    <div className="space-y-2 border-t border-slate-100 pt-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-slate-700">Recent Deliveries</p>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-primary-600 hover:underline"
        >
          <RefreshCw className="h-3 w-3" /> Refresh
        </button>
      </div>

      {loading ? (
        <p className="text-xs text-slate-500">Loading logs...</p>
      ) : logs.length === 0 ? (
        <p className="text-xs text-slate-500">
          No deliveries yet. Click Test Ping to try.
        </p>
      ) : (
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {logs.map((d) => (
            <div
              key={d.id}
              className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${statusStyle[d.status]}`}
                >
                  {d.status} {d.httpStatus ? `(${d.httpStatus})` : ""}
                </span>
                <span className="font-mono font-semibold text-slate-800">
                  {d.eventType}
                </span>
                <span className="text-slate-400">
                  Attempts: {d.attemptCount}
                </span>
                {d.errorMessage && (
                  <span className="text-red-500">{d.errorMessage}</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400">
                  {new Date(d.createdAt).toLocaleTimeString()}
                </span>
                {d.status !== "SUCCESS" && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onRetry(d.id)}
                    className="h-7 px-2 text-[11px]"
                  >
                    Retry
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
