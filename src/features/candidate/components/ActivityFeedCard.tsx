import React from "react";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";
import { timeAgo } from "@/lib/format";
import { notificationLink } from "@/features/notifications/utils";
import {
  useMarkRead,
  useNotificationList,
} from "@/features/notifications/hooks/useNotifications";

/** The last few notifications, so the dashboard answers "what changed?". */
export const ActivityFeedCard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: items = [], isLoading } = useNotificationList(true, 5);
  const markRead = useMarkRead();

  return (
    <Card className="p-0 shadow-xs">
      <div className="border-b border-slate-100 px-5 py-4">
        <h2 className="text-sm font-bold text-slate-900">Recent activity</h2>
        <p className="mt-0.5 text-xs text-slate-400">
          Updates on your applications
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3 p-5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-10 animate-pulse rounded-lg bg-slate-100"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="space-y-2 px-5 py-9 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-300">
            <Bell className="h-5 w-5" />
          </div>
          <p className="text-xs font-semibold text-slate-600">
            Nothing new yet
          </p>
          <p className="text-[11px] text-slate-400">
            Status changes will appear here.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {items.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => {
                  if (!n.read) markRead.mutate(n.id);
                  const link = notificationLink(n, user?.role);
                  if (link) navigate(link);
                }}
                className="flex w-full cursor-pointer items-start gap-3 px-5 py-3 text-left transition-colors hover:bg-slate-50"
              >
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-slate-200" : "bg-primary-600"}`}
                  aria-label={n.read ? "Read" : "Unread"}
                />
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-xs leading-snug ${n.read ? "font-medium text-slate-600" : "font-bold text-slate-900"}`}
                  >
                    {n.subject}
                  </p>
                  <p className="mt-0.5 text-[10px] font-medium text-slate-400">
                    {timeAgo(n.createdAt)}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
};
