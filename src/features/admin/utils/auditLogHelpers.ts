import { humanizeEnum } from "@/lib/format";
import type { AuditLogItem } from "@/types/admin";

export type CategoryTab = "ALL" | "CRITICAL" | "AUTH" | "MODERATION";

export const CRITICAL_ACTIONS = new Set([
  "USER_BLOCKED",
  "USER_FORCE_LOGOUT",
  "USER_LOGIN_FAILED",
  "COMPANY_SUSPENDED",
  "JOB_HIDDEN",
  "FEATURE_FLAG_UPDATED",
]);

const AUTH_ACTIONS = new Set([
  "USER_LOGIN",
  "USER_LOGOUT",
  "USER_LOGIN_FAILED",
  "USER_FORCE_LOGOUT",
]);

export const TARGET_OPTIONS = [
  { value: "ALL", label: "All Targets" },
  { value: "COMPANY", label: "Company" },
  { value: "USER", label: "User" },
  { value: "JOB", label: "Job" },
  { value: "JOB_REPORT", label: "Job Report" },
  { value: "PLATFORM", label: "Platform" },
];

export function matchesCategory(action: string, tab: CategoryTab): boolean {
  if (tab === "ALL") return true;
  if (tab === "CRITICAL") return CRITICAL_ACTIONS.has(action);
  if (tab === "AUTH") return AUTH_ACTIONS.has(action);
  return !AUTH_ACTIONS.has(action);
}

export function actionBadgeClass(action: string): string {
  if (
    action === "USER_LOGIN_FAILED" ||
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
  if (action === "USER_LOGIN") return "border-sky-200 bg-sky-50 text-sky-700";
  if (action === "USER_LOGOUT")
    return "border-slate-200 bg-slate-100 text-slate-700";
  return "border-emerald-200 bg-emerald-50 text-emerald-700";
}

export function formatAuditDetails(log: AuditLogItem): string {
  if (log.details?.trim()) return log.details;
  if (log.action === "COMPANY_APPROVED")
    return "Approved employer workspace for live job publishing.";
  if (log.action === "USER_UNBLOCKED")
    return "Restored account access for user.";
  if (log.action === "JOB_UNHIDDEN")
    return "Restored job visibility on public board.";
  return "No additional notes recorded.";
}

export function formatAuditTarget(log: AuditLogItem): string {
  if (!log.targetId || log.targetId <= 0) return humanizeEnum(log.targetType);
  return `${humanizeEnum(log.targetType)} #${log.targetId}`;
}

export function exportAuditCsv(rows: AuditLogItem[]) {
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = [
    "Timestamp",
    "Severity",
    "Action",
    "Target",
    "Actor",
    "Details",
  ].join(",");
  const lines = rows.map((r) =>
    [
      new Date(r.createdAt).toISOString(),
      CRITICAL_ACTIONS.has(r.action) ? "CRITICAL" : "ROUTINE",
      r.action,
      formatAuditTarget(r),
      r.actorEmail,
      formatAuditDetails(r),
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
