import React from "react";
import { useNavigate } from "react-router-dom";
import { ScrollText } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { humanizeEnum, timeAgo } from "@/lib/format";
import type { AuditLogItem } from "@/types/admin";

interface RecentAuditCardProps {
  items: AuditLogItem[];
}

const getBadgeTone = (action: string) => {
  if (/BLOCK|HIDE|SUSPEND|REJECT|DELETE|LOGOUT/.test(action)) {
    return "border-rose-200 bg-rose-50 text-rose-700";
  }
  if (/APPROVE|UNBLOCK|UNHIDE|VERIFY|RESOLVE/.test(action)) {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  if (/FLAG|CONFIG|BILLING/.test(action)) {
    return "border-indigo-200 bg-indigo-50 text-indigo-700";
  }
  return "border-slate-200 bg-slate-100 text-slate-700";
};

export const RecentAuditCard: React.FC<RecentAuditCardProps> = ({ items }) => {
  const navigate = useNavigate();

  return (
    <Card className="space-y-3 p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ScrollText className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-bold text-slate-900">
            Recent Admin Activity
          </h2>
        </div>
        <button
          type="button"
          onClick={() => navigate("/admin/audit-logs")}
          className="cursor-pointer text-xs font-bold text-indigo-600 hover:text-indigo-700"
        >
          View all →
        </button>
      </div>

      {items.length === 0 ? (
        <p className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-400">
          No moderation actions recorded yet.
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {items.map((item) => {
            const targetLabel =
              item.targetId && item.targetId > 0
                ? `${humanizeEnum(item.targetType)} #${item.targetId}`
                : humanizeEnum(item.targetType);

            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 py-2.5 text-xs"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${getBadgeTone(item.action)}`}
                    >
                      {humanizeEnum(item.action)}
                    </span>
                    <span className="font-semibold text-slate-700">
                      {targetLabel}
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-slate-400">
                    by {item.actorEmail}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] font-medium text-slate-400">
                  {timeAgo(item.createdAt)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};
