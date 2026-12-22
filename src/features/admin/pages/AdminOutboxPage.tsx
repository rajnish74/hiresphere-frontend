import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  RefreshCw,
  RotateCcw,
  CheckCircle2,
  Clock,
  AlertOctagon,
  Loader2,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import {
  outboxService,
  type OutboxStatus,
  type OutboxEventDto,
} from "@/services/outboxService";
import { getErrorMessage } from "@/lib/errors";

const STATUS_TABS: Array<{ key: "ALL" | OutboxStatus; label: string }> = [
  { key: "ALL", label: "All Events" },
  { key: "DEAD", label: "Dead (DLQ)" },
  { key: "PENDING", label: "Pending" },
  { key: "PROCESSED", label: "Processed" },
];

const statusBadge = (status: OutboxStatus) => {
  switch (status) {
    case "PROCESSED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "DEAD":
      return "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
};

const formatTime = (iso: string | null) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
};

export const AdminOutboxPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<"ALL" | OutboxStatus>("ALL");
  const [page, setPage] = useState(0);

  const filterParam = statusFilter === "ALL" ? undefined : statusFilter;

  const { data: stats, isFetching: statsLoading } = useQuery({
    queryKey: ["admin", "outbox", "stats"],
    queryFn: outboxService.stats,
    refetchInterval: 15_000,
  });

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["admin", "outbox", "list", statusFilter, page],
    queryFn: () => outboxService.list(filterParam, page, 20),
    refetchInterval: 15_000,
  });

  const refreshAll = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin", "outbox"] });
  };

  const replayOne = useMutation({
    mutationFn: (id: number) => outboxService.replay(id),
    onSuccess: () => {
      toast.success("Event requeued for delivery");
      refreshAll();
    },
    onError: (err) => toast.error(getErrorMessage(err, "Replay failed")),
  });

  const replayAllDead = useMutation({
    mutationFn: outboxService.replayAllDead,
    onSuccess: (res) => {
      toast.success(`Requeued ${res?.requeued ?? 0} dead event(s)`);
      refreshAll();
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not replay dead events")),
  });

  const rows: OutboxEventDto[] = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Layers className="w-6 h-6 text-primary-600" />
            <span>Outbox &amp; Dead Letter Queue</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Monitor transactional event delivery, exponential backoff retries,
            and replay failed DLQ events.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isFetching || statsLoading ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            disabled={!stats || stats.dead === 0 || replayAllDead.isPending}
            onClick={() => replayAllDead.mutate()}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {replayAllDead.isPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RotateCcw className="w-3.5 h-3.5" />
            )}
            <span>Replay All Dead ({stats?.dead ?? 0})</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 bg-white border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Pending</p>
            <p className="text-2xl font-black text-amber-600 tabular-nums mt-0.5">
              {stats?.pending ?? 0}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </Card>

        <Card className="p-5 bg-white border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Processed</p>
            <p className="text-2xl font-black text-emerald-600 tabular-nums mt-0.5">
              {stats?.processed ?? 0}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </Card>

        <Card className="p-5 bg-white border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Dead (DLQ)</p>
            <p className="text-2xl font-black text-rose-600 tabular-nums mt-0.5">
              {stats?.dead ?? 0}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertOctagon className="w-5 h-5" />
          </div>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setStatusFilter(tab.key);
              setPage(0);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              statusFilter === tab.key
                ? "bg-primary-600 text-white border-primary-600"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <Card className="overflow-hidden bg-white border-slate-200">
        {isLoading ? (
          <div className="p-16 flex flex-col items-center justify-center gap-2 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
            <span className="text-xs font-semibold">
              Loading outbox events...
            </span>
          </div>
        ) : rows.length === 0 ? (
          <div className="p-16 text-center space-y-1">
            <p className="text-sm font-bold text-slate-700">No events found</p>
            <p className="text-xs text-slate-400">
              {statusFilter === "DEAD"
                ? "DLQ is empty — every event was delivered cleanly."
                : "Events will appear here after hiring actions run."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Event</th>
                  <th className="py-3 px-4">Aggregate</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Retries</th>
                  <th className="py-3 px-4">Last Error</th>
                  <th className="py-3 px-4">Created</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4 font-mono text-slate-500">
                      #{ev.id}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {ev.eventType}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {ev.aggregateType}:{ev.aggregateId}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusBadge(ev.status)}`}
                      >
                        {ev.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 tabular-nums text-slate-600">
                      {ev.retryCount} / {ev.maxRetries}
                    </td>
                    <td
                      className="py-3 px-4 max-w-[240px] truncate text-rose-600"
                      title={ev.lastError ?? undefined}
                    >
                      {ev.lastError || "—"}
                    </td>
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                      {formatTime(ev.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {ev.status !== "PROCESSED" ? (
                        <button
                          type="button"
                          disabled={replayOne.isPending}
                          onClick={() => replayOne.mutate(ev.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary-50 text-primary-700 border border-primary-200 text-[11px] font-bold hover:bg-primary-100 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Replay</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          {formatTime(ev.processedAt)}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 text-xs text-slate-600">
            <span>
              Page {page + 1} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="px-3 py-1 rounded-lg border border-slate-200 bg-white disabled:opacity-40 cursor-pointer"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded-lg border border-slate-200 bg-white disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
