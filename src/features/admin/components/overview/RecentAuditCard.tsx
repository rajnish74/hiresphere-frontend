import React from "react";
import { useNavigate } from "react-router-dom";
import { ScrollText } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { humanizeEnum, timeAgo } from "@/lib/format";
import type { AuditLogItem } from "@/types/admin";

interface RecentAuditCardProps {
  items: AuditLogItem[];
}

export const RecentAuditCard: React.FC<RecentAuditCardProps> = ({ items }) => {
  const navigate = useNavigate();

  return (
    <Card className="space-y-3 p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ScrollText className="h-4 w-4 text-primary-600" />
          <h2 className="text-sm font-bold text-slate-900">
            Recent Admin Activity
          </h2>
        </div>
        <button
          type="button"
          onClick={() => navigate("/admin/audit-logs")}
          className="cursor-pointer text-xs font-bold text-primary-600 hover:text-primary-700"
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
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 py-2.5 text-xs"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-800">
                  {humanizeEnum(item.action)} · {item.targetType} #
                  {item.targetId}
                </p>
                <p className="truncate text-[11px] text-slate-400">
                  by {item.actorEmail}
                </p>
              </div>
              <span className="shrink-0 text-[11px] text-slate-400">
                {timeAgo(item.createdAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
