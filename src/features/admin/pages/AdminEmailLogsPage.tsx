import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Mail } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import { EmptyState, ErrorState, PageLoader } from "@/components/common/states";
import { adminService } from "@/services/adminService";
import { queryKeys } from "@/lib/queryKeys";
import { getErrorMessage } from "@/lib/errors";
import { timeAgo } from "@/lib/format";
import type { AdminEmailStatus } from "@/types/admin";
import { AdminPagination } from "../components/AdminPagination";

const EMAIL_STATUS_OPTIONS = [
  { value: "ALL", label: "All Deliveries" },
  { value: "SENT", label: "Sent" },
  { value: "FAILED", label: "Failed" },
  { value: "SKIPPED", label: "Skipped" },
];

export const AdminEmailLogsPage: React.FC = () => {
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(0);

  const params = {
    status: status === "ALL" ? undefined : (status as AdminEmailStatus),
    page,
    size: 20,
  };

  const query = useQuery({
    queryKey: queryKeys.admin.emailLogs(params),
    queryFn: () => adminService.listEmailLogs(params),
    select: (res) => res.data,
  });

  const data = query.data;
  const items = data?.content ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Email Delivery Logs
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Inspect outbound notification status, retries, and delivery errors.
          </p>
        </div>

        <CustomDropdown
          value={status}
          onChange={(v) => {
            setStatus(v);
            setPage(0);
          }}
          options={EMAIL_STATUS_OPTIONS}
          className="w-44"
          buttonClassName="h-10"
          align="right"
        />
      </div>

      {query.isLoading ? (
        <PageLoader label="Loading email logs..." />
      ) : query.isError ? (
        <ErrorState
          message={getErrorMessage(query.error)}
          onRetry={() => query.refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Mail className="h-6 w-6" />}
          title="No email logs found"
          description="Outbound system emails will appear here."
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3">Recipient & Subject</th>
                  <th className="px-4 py-3">Template</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Attempts</th>
                  <th className="px-5 py-3 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3">
                      <p className="font-bold text-slate-900">
                        {log.recipient}
                      </p>
                      <p className="max-w-xs truncate text-[11px] text-slate-500">
                        {log.subject}
                      </p>
                      {log.error && (
                        <p className="mt-1 text-[11px] text-rose-600">
                          {log.error}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                      {log.template}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                          log.status === "SENT"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : log.status === "FAILED"
                              ? "border-rose-200 bg-rose-50 text-rose-700"
                              : "border-slate-200 bg-slate-100 text-slate-600"
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{log.attempts}</td>
                    <td className="px-5 py-3 text-right text-slate-400">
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
