import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Clock,
  ExternalLink,
  FlaskConical,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { adminErrorService } from "@/services/adminErrorService";
import { getErrorMessage } from "@/lib/errors";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { AdminErrorTable } from "@/components/admin/AdminErrorTable";

export const AdminErrorMonitorPage: React.FC = () => {
  const qc = useQueryClient();
  const [confirmClear, setConfirmClear] = useState(false);

  const query = useQuery({
    queryKey: ["admin", "errors"],
    queryFn: () => adminErrorService.getOverview(100),
  });

  const invalidate = () =>
    qc.invalidateQueries({ queryKey: ["admin", "errors"] });

  const testMutation = useMutation({
    mutationFn: adminErrorService.logSyntheticTest,
    onSuccess: () => {
      toast.success("Synthetic test event logged!");
      invalidate();
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not log test event.")),
  });

  const purgeMutation = useMutation({
    mutationFn: adminErrorService.purgeExpired,
    onSuccess: (n) => {
      toast.success(`TTL purge complete — removed ${n} expired row(s).`);
      invalidate();
    },
    onError: (err) => toast.error(getErrorMessage(err, "TTL purge failed.")),
  });

  const clearMutation = useMutation({
    mutationFn: adminErrorService.clearAll,
    onSuccess: (n) => {
      setConfirmClear(false);
      toast.success(`Cleared ${n} stored error log(s).`);
      invalidate();
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not clear logs.")),
  });

  const data = query.data;

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            System Error Monitor (5xx)
          </h1>
          <p className="text-xs text-slate-500">
            14-day TTL-bounded server error ledger paired with external Sentry
            tracing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="https://hiresphere.sentry.io/issues/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-bold text-white hover:bg-slate-800"
          >
            Open Sentry <ExternalLink className="h-3.5 w-3.5" />
          </a>

          <button
            type="button"
            disabled={testMutation.isPending}
            onClick={() => testMutation.mutate()}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 text-xs font-bold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
          >
            <FlaskConical className="h-3.5 w-3.5" /> Log Test
          </button>

          <button
            type="button"
            disabled={purgeMutation.isPending}
            onClick={() => purgeMutation.mutate()}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Clock className="h-3.5 w-3.5" /> Run TTL Purge
          </button>

          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            disabled={!data || data.totalStoredCount === 0}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear All
          </button>

          <button
            type="button"
            onClick={() => void query.refetch()}
            className="inline-flex h-9 cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-2.5 text-slate-600 hover:bg-slate-50"
            title="Refresh"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${query.isFetching ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">
            Errors (Last 24h)
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-rose-600">
            {data?.last24hCount ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">
            Errors (Last 7d)
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-slate-900">
            {data?.last7dCount ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">Stored Rows</p>
          <p className="mt-1.5 text-2xl font-extrabold text-slate-900">
            {data?.totalStoredCount ?? 0}{" "}
            <span className="text-xs font-normal text-slate-400">
              / 500 cap
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">
            Auto-Delete TTL
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-emerald-700">
            {data?.retentionDays ?? 14} days
          </p>
        </div>
      </div>

      {/* Recent Errors Table with Search & Pagination */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <AdminErrorTable
          errors={data?.recentErrors ?? []}
          isLoading={query.isLoading}
        />
      </section>

      <ConfirmationModal
        isOpen={confirmClear}
        title="Clear all stored error logs?"
        description="This removes all rows from system_error_logs in PostgreSQL. External Sentry history remains untouched."
        confirmLabel="Yes, Clear All"
        variant="danger"
        isLoading={clearMutation.isPending}
        onConfirm={() => clearMutation.mutate()}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
};

export default AdminErrorMonitorPage;
