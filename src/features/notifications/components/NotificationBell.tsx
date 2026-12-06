import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Building2,
  CheckCheck,
  EyeOff,
  FileText,
  Flag,
  Loader2,
  RefreshCw,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { timeAgo } from "@/lib/format";
import type { AppNotification, NotificationType } from "@/types/notification";
import { notificationLink } from "../utils";
import {
  useMarkAllRead,
  useMarkRead,
  useNotificationList,
  useUnreadCount,
} from "../hooks/useNotifications";

const TYPE_ICON: Record<NotificationType, LucideIcon> = {
  APPLICATION_SUBMITTED: FileText,
  APPLICATION_WITHDRAWN: Undo2,
  APPLICATION_STATUS_CHANGED: RefreshCw,
  COMPANY_STATUS_CHANGED: Building2,
  JOB_HIDDEN: EyeOff,
  JOB_REPORT_CLOSED: Flag,
};

export const NotificationBell: React.FC<{
  /** Tailwind `top-*` class for the mobile (fixed) panel, to sit below the header. */
  mobileTopClass?: string;
}> = ({ mobileTopClass = "top-[4.25rem]" }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const { data: unread = 0 } = useUnreadCount();
  const list = useNotificationList(open);
  const markRead = useMarkRead();
  const markAll = useMarkAllRead();

  // Close on outside click and on Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node))
        setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleOpenItem = (n: AppNotification) => {
    if (!n.read) markRead.mutate(n.id);
    setOpen(false);
    const link = notificationLink(n, user?.role);
    if (link) navigate(link);
  };

  const badge = unread > 9 ? "9+" : String(unread);
  const items = list.data ?? [];

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={
          unread > 0 ? `Notifications, ${unread} unread` : "Notifications"
        }
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`relative cursor-pointer rounded-xl p-2 transition-colors ${
          open
            ? "bg-slate-100 text-slate-900"
            : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
        }`}
      >
        <Bell className="h-[18px] w-[18px]" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
            {badge}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className={`fixed inset-x-3 ${mobileTopClass} z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[24rem]`}
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Notifications
              </h3>
              <p className="text-[11px] text-slate-400">
                {unread > 0 ? `${unread} unread` : "You're all caught up"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => markAll.mutate()}
              disabled={unread === 0 || markAll.isPending}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-primary-600 transition-colors hover:bg-primary-50 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent"
            >
              <CheckCheck className="h-3.5 w-3.5" /> Mark all read
            </button>
          </div>

          <div className="max-h-[min(26rem,70vh)] overflow-y-auto">
            {list.isLoading ? (
              <div className="flex items-center justify-center gap-2 py-12 text-xs text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading...
              </div>
            ) : list.isError ? (
              <div className="space-y-2 px-4 py-10 text-center">
                <p className="text-xs text-slate-500">
                  Could not load notifications.
                </p>
                <button
                  type="button"
                  onClick={() => list.refetch()}
                  className="cursor-pointer text-xs font-semibold text-primary-600 hover:underline"
                >
                  Try again
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="space-y-2 px-4 py-12 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-50 text-slate-300">
                  <Bell className="h-5 w-5" />
                </div>
                <p className="text-sm font-semibold text-slate-700">
                  No notifications yet
                </p>
                <p className="text-xs text-slate-400">
                  Updates on your applications will show up here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {items.map((n) => {
                  const Icon = TYPE_ICON[n.type] ?? Bell;
                  return (
                    <li key={n.id}>
                      <button
                        type="button"
                        onClick={() => handleOpenItem(n)}
                        className={`flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 ${
                          n.read ? "" : "bg-primary-50/40"
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                            n.read
                              ? "bg-slate-100 text-slate-400"
                              : "bg-primary-100 text-primary-600"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-xs leading-snug ${n.read ? "font-medium text-slate-600" : "font-bold text-slate-900"}`}
                          >
                            {n.subject}
                          </p>
                          {n.detail && (
                            <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-500">
                              {n.detail}
                            </p>
                          )}
                          <p className="mt-1 text-[10px] font-medium text-slate-400">
                            {timeAgo(n.createdAt)}
                          </p>
                        </div>
                        {!n.read && (
                          <span
                            className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary-600"
                            aria-label="Unread"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
