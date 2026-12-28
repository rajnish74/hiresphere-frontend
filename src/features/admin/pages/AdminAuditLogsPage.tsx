import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Download,
  KeyRound,
  Layers,
  ScrollText,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import { EmptyState, ErrorState, PageLoader } from "@/components/common/states";
import { adminService } from "@/services/adminService";
import { queryKeys } from "@/lib/queryKeys";
import { getErrorMessage } from "@/lib/errors";
import { humanizeEnum, timeAgo } from "@/lib/format";
import type { AuditTargetType } from "@/types/admin";
import { AdminPagination } from "../components/AdminPagination";
import {
  actionBadgeClass,
  CRITICAL_ACTIONS,
  exportAuditCsv,
  formatAuditDetails,
  formatAuditTarget,
  matchesCategory,
  TARGET_OPTIONS,
  type CategoryTab,
} from "../utils/auditLogHelpers";

const TABS = [
  {
    id: "ALL" as CategoryTab,
    label: "All Activity",
    icon: Layers,
    activeCls: "border-slate-900 bg-slate-900 text-white",
  },
  {
    id: "CRITICAL" as CategoryTab,
    label: "Critical & Security",
    icon: ShieldAlert,
    activeCls: "border-rose-600 bg-rose-600 text-white",
  },
  {
    id: "AUTH" as CategoryTab,
    label: "Daily Auth (Login / Logout)",
    icon: KeyRound,
    activeCls: "border-sky-600 bg-sky-600 text-white",
  },
  {
    id: "MODERATION" as CategoryTab,
    label: "Moderation & Ops",
    icon: ShieldCheck,
    activeCls: "border-emerald-600 bg-emerald-600 text-white",
  },
];

export const AdminAuditLogsPage: React.FC = () => {
  const [category, setCategory] = useState<CategoryTab>("ALL");
  const [targetType, setTargetType] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);

  const params = {
    targetType:
      targetType === "ALL" ? undefined : (targetType as AuditTargetType),
    page,
    size: 50,
  };

  const query = useQuery({
    queryKey: queryKeys.admin.auditLogs(params),
    queryFn: () => adminService.listAuditLogs(params),
    select: (res) => res.data,
  });

  const data = query.data;
  const raw = data?.content ?? [];

  const counts = useMemo(
    () => ({
      ALL: raw.length,
      CRITICAL: raw.filter((r) => matchesCategory(r.action, "CRITICAL")).length,
      AUTH: raw.filter((r) => matchesCategory(r.action, "AUTH")).length,
      MODERATION: raw.filter((r) => matchesCategory(r.action, "MODERATION"))
        .length,
    }),
    [raw],
  );

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return raw.filter((log) => {
      if (!matchesCategory(log.action, category)) return false;
      if (!q) return true;
      return (
        log.action.toLowerCase().includes(q) ||
        log.actorEmail.toLowerCase().includes(q) ||
        formatAuditTarget(log).toLowerCase().includes(q) ||
        formatAuditDetails(log).toLowerCase().includes(q)
      );
    });
  }, [raw, category, search]);

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Immutable Audit Logs
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Chronological compliance trail of authentication, critical security
            controls, and moderation actions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search logs, email, IP..."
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
            onClick={() => exportAuditCsv(items)}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {TABS.map(({ id, label, icon: Icon, activeCls }) => {
          const active = category === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setCategory(id)}
              className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-xs font-bold transition-all ${
                active
                  ? activeCls
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}
              >
                {counts[id]}
              </span>
            </button>
          );
        })}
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
          description="Try switching category tabs or clearing the search filter."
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
                  <th className="px-4 py-3">Actor</th>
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
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${actionBadgeClass(log.action)}`}
                        >
                          {humanizeEnum(log.action)}
                        </span>
                        {CRITICAL_ACTIONS.has(log.action) && (
                          <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-rose-700">
                            Critical
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap font-mono text-[11px] font-semibold text-slate-700">
                      {formatAuditTarget(log)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-slate-600">
                      {log.actorEmail}
                    </td>
                    <td className="min-w-[280px] px-5 py-3.5 leading-relaxed text-slate-700">
                      {formatAuditDetails(log)}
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
