import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ScrollText } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import { EmptyState, ErrorState, PageLoader } from "@/components/common/states";
import { adminService } from "@/services/adminService";
import { queryKeys } from "@/lib/queryKeys";
import { getErrorMessage } from "@/lib/errors";
import { humanizeEnum, timeAgo } from "@/lib/format";
import type { AuditTargetType } from "@/types/admin";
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

export const AdminAuditLogsPage: React.FC = () => {
  const [targetType, setTargetType] = useState("ALL");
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
  const items = data?.content ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Immutable Audit Logs
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Compliance trail of every admin moderation, security, and platform
            action.
          </p>
        </div>

        <CustomDropdown
          value={targetType}
          onChange={(v) => {
            setTargetType(v);
            setPage(0);
          }}
          options={TARGET_OPTIONS}
          className="w-44"
          buttonClassName="h-10"
          align="right"
        />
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
          title="No audit events found"
          description="Admin moderation actions will be recorded here automatically."
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3">Action</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Admin</th>
                  <th className="px-4 py-3">Details</th>
                  <th className="px-5 py-3 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${actionBadgeClass(log.action)}`}
                      >
                        {humanizeEnum(log.action)}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                      {log.targetType} #{log.targetId}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {log.actorEmail}
                    </td>
                    <td className="max-w-md whitespace-normal break-words px-4 py-3 text-slate-600">
                      {log.details || "—"}
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap text-slate-400">
                      {timeAgo(log.createdAt)}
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
