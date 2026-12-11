import React, { useState } from "react";
import { History, Pause, Play, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { getErrorMessage } from "@/lib/errors";
import {
  webhookService,
  type WebhookDelivery,
  type WebhookEndpoint,
} from "@/services/webhookService";
import { WebhookDeliveryLogList } from "./WebhookDeliveryLogList";

interface WebhookEndpointCardProps {
  endpoint: WebhookEndpoint;
  onUpdated: (updated: WebhookEndpoint) => void;
  onDeleted: (id: number) => void;
}

export const WebhookEndpointCard: React.FC<WebhookEndpointCardProps> = ({
  endpoint,
  onUpdated,
  onDeleted,
}) => {
  const [busy, setBusy] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [logs, setLogs] = useState<WebhookDelivery[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const loadLogs = async () => {
    setShowLogs(true);
    setLoadingLogs(true);
    try {
      setLogs(await webhookService.deliveries(endpoint.id));
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not load delivery logs"));
    } finally {
      setLoadingLogs(false);
    }
  };

  const handleTest = async () => {
    setBusy(true);
    try {
      const res = await webhookService.sendTest(endpoint.id);
      toast.success(
        res.status === "SUCCESS"
          ? `Test ping delivered (HTTP ${res.httpStatus})`
          : `Test ping failed (${res.errorMessage ?? "error"})`,
      );
      await loadLogs();
    } catch (err) {
      toast.error(getErrorMessage(err, "Test ping failed"));
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async () => {
    setBusy(true);
    try {
      const updated = await webhookService.toggle(endpoint.id);
      onUpdated(updated);
      toast.success(updated.active ? "Webhook resumed" : "Webhook paused");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update webhook"));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await webhookService.remove(endpoint.id);
      onDeleted(endpoint.id);
      toast.success("Webhook deleted");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete webhook"));
    } finally {
      setBusy(false);
    }
  };

  const handleRetry = async (deliveryId: number) => {
    try {
      const res = await webhookService.retryDelivery(deliveryId);
      toast.success(
        res.status === "SUCCESS"
          ? `Retry succeeded (HTTP ${res.httpStatus})`
          : `Retry failed (${res.errorMessage ?? "error"})`,
      );
      await loadLogs();
    } catch (err) {
      toast.error(getErrorMessage(err, "Retry failed"));
    }
  };

  return (
    <Card className="space-y-4 border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                endpoint.active
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {endpoint.active ? "Active" : "Paused"}
            </span>
            <code className="break-all text-xs font-semibold text-slate-900">
              {endpoint.url}
            </code>
          </div>
          {endpoint.description && (
            <p className="text-xs text-slate-500">{endpoint.description}</p>
          )}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {endpoint.events.map((ev) => (
              <span
                key={ev}
                className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700"
              >
                {ev}
              </span>
            ))}
            <span className="ml-2 font-mono text-[10px] text-slate-400">
              Secret: {endpoint.secretPreview}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={handleTest}
            className="h-8 gap-1.5 text-xs"
          >
            <Send className="h-3.5 w-3.5" /> Test Ping
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => (showLogs ? setShowLogs(false) : void loadLogs())}
            className="h-8 gap-1.5 text-xs"
          >
            <History className="h-3.5 w-3.5" /> Logs
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={handleToggle}
            className="h-8 text-xs"
          >
            {endpoint.active ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={handleDelete}
            className="h-8 border-red-200 text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {showLogs && (
        <WebhookDeliveryLogList
          logs={logs}
          loading={loadingLogs}
          onRefresh={() => void loadLogs()}
          onRetry={(id) => void handleRetry(id)}
        />
      )}
    </Card>
  );
};
