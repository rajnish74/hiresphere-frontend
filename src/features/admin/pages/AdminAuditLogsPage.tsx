import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, ScrollText, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import { EmptyState, ErrorState, PageLoader } from "@/components/common/states";
import { adminService } from "@/services/adminService";
import { queryKeys } from "@/lib/queryKeys";
import { getErrorMessage } from "@/lib/errors";
import { humanizeEnum, timeAgo } from "@/lib/format";
import type { AuditLogItem, AuditTargetType } from "@/types/admin";
import { AdminPagination } from "../components/AdminPagination";

const TARGET_OPTIONS = [
  { value: "ALL", label: "All Targets" },
  { value: "COMPANY", label: "Company" },
  { value: "USER", label: "User" },
  { value: "JOB", label: "Job" },
  { value: "JOB_REPORT", label: "Job Report" },
  { value: "PLATFORM", label: "Platform" },
];

function actionBadgeClass(action: string): string {
  if (
    action.includes("REJECT") ||
    (action.includes("BLOCK") && !action.includes("UNBLOCK")) ||
    action.includes("SUSPEND") ||
    (action.includes("HIDDEN") && !action.includes("UNHIDDEN"))
  ) {
    return "border-rose-200 bg-rose-50 text-rose-700";
  }
  if (
    action.includes("FORCE_LOGOUT") ||
    action.includes("FEATURE_FLAG") ||
    action.includes("DISMISS")
  ) {
    return "border-amber-200 bg-amber-50 text-amber-800";
  }
  return "border-emerald-200 bg-emerald-50 text-emerald-700";
}

function formatDetails(log: AuditLogItem): string {
  if (log.details && log.details.trim()) return log.details;
  switch (log.action) {
    case "COMPANY_APPROVED":
      return "Approved employer workspace for live job publishing.";
    case "USER_UNBLOCKED":
      return "Restored account access for user.";
    case "JOB_UNHIDDEN":
      return "Restored job visibility on public board.";
    default:
      return "No additional notes recorded.";
  }
}

function exportCsv(rows: AuditLogItem[]) {
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = ["Timestamp", "Action", "Target", "Admin", "Details"].join(
    ",",
  );
  const lines = rows.map((r) =>
    [
      new Date(r.createdAt).toISOString(),
      r.action,
      `${r.targetType} #${r.targetId}`,
      r.actorEmail,
      formatDetails(r),
    ]
      .map(esc)
      .join(","),
  );
  const blob = new Blob([[header, ...lines].join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `hiresphere-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const AdminAuditLogsPage: React.FC = () => {
  const [targetType, setTargetType] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);

  const params = {
    targetType:
      targetType === "ALL" ? undefined : (targetType as AuditTargetType),
    page,
    size: 20,
  };

  const query = useQuery({
    queryKey: queryKeys.admin.auditLogs(params),
    queryFn: () => adminService.listAuditLogs(params),
    select: (res) => res.data,
  });

  const data = query.data;
  const items = useMemo(() => {
    const raw = data?.content ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return raw;
    return raw.filter(
      (log) =>
        log.action.toLowerCase().includes(q) ||
        log.actorEmail.toLowerCase().includes(q) ||
        `${log.targetType} #${log.targetId}`.toLowerCase().includes(q) ||
        formatDetails(log).toLowerCase().includes(q),
    );
  }, [data?.content, search]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Immutable Audit Logs
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Chronological compliance trail of admin moderation, security, and
            platform changes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search logs, email, reason..."
              className="h-10 rounded-xl bg-white pl-8 text-xs"
            />
          </div>

          <CustomDropdown
            value={targetType}
            onChange={(v) => {
              setTargetType(v);
              setPage(0);
            }}
            options={TARGET_OPTIONS}
            className="w-40"
            buttonClassName="h-10"
            align="right"
          />

          <button
            type="button"
            disabled={items.length === 0}
            onClick={() => exportCsv(items)}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {query.isLoading ? (
        <PageLoader label="Loading audit logs..." />
      ) : query.isError ? (
        <ErrorState
          message={getErrorMessage(query.error)}
          onRetry={() => query.refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<ScrollText className="h-6 w-6" />}
          title="No matching audit events"
          description="Admin moderation and security actions will appear here automatically."
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3">Time</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Admin</th>
                  <th className="px-5 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top">
                {items.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <p className="font-semibold text-slate-800">
                        {new Date(log.createdAt).toLocaleString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {timeAgo(log.createdAt)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${actionBadgeClass(log.action)}`}
                      >
                        {humanizeEnum(log.action)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap font-mono text-[11px] font-semibold text-slate-700">
                      {log.targetType} #{log.targetId}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-slate-600">
                      {log.actorEmail}
                    </td>
                    <td className="min-w-[280px] px-5 py-3.5 leading-relaxed text-slate-700">
                      {formatDetails(log)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data && (
            <AdminPagination
              page={data.page}
              totalPages={data.totalPages}
              totalElements={data.totalElements}
              onPageChange={setPage}
            />
          )}
        </Card>
      )}
    </div>
  );
};
