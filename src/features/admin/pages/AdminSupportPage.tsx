import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LifeBuoy, RefreshCw, Send } from "lucide-react";
import { toast } from "sonner";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import {
  supportService,
  type SupportTicketDto,
} from "@/services/supportService";
import { getErrorMessage } from "@/lib/errors";
import { humanizeEnum, timeAgo } from "@/lib/format";
import {
  TicketPriorityBadge,
  TicketRoleBadge,
  TicketStatusBadge,
} from "@/features/support/components/TicketBadges";

const STATUS_TABS = ["ALL", "OPEN", "IN_PROGRESS", "RESOLVED"];

const REPLY_STATUS_OPTIONS = [
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "CLOSED", label: "Closed" },
];

export const AdminSupportPage: React.FC = () => {
  const qc = useQueryClient();
  const [tab, setTab] = useState("ALL");
  const [drafts, setDrafts] = useState<
    Record<number, { status: string; reply: string }>
  >({});

  const query = useQuery({
    queryKey: ["admin", "support", tab],
    queryFn: () => supportService.listAdminOverview(tab),
  });

  const replyMutation = useMutation({
    mutationFn: ({
      id,
      status,
      reply,
    }: {
      id: number;
      status: string;
      reply: string;
    }) => supportService.adminReply(id, status, reply),
    onSuccess: (t) => {
      toast.success(`${t.ticketCode} updated to ${t.status} — user emailed!`);
      qc.invalidateQueries({ queryKey: ["admin", "support"] });
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not update ticket.")),
  });

  const getDraft = (t: SupportTicketDto) =>
    drafts[t.id] ?? {
      status: t.status === "OPEN" ? "RESOLVED" : t.status,
      reply: t.adminReply ?? "",
    };

  const data = query.data;

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Support Desk Inbox
          </h1>
          <p className="text-xs text-slate-500">
            Resolve candidate &amp; recruiter tickets with automatic email
            notifications.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void query.refetch()}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${query.isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-2xl border border-rose-200/70 bg-rose-50/40 p-4">
          <p className="text-xs font-bold text-rose-700">Open Tickets</p>
          <p className="mt-1 text-2xl font-black text-rose-700">
            {data?.openCount ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200/70 bg-amber-50/40 p-4">
          <p className="text-xs font-bold text-amber-800">In Progress</p>
          <p className="mt-1 text-2xl font-black text-amber-800">
            {data?.inProgressCount ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/40 p-4">
          <p className="text-xs font-bold text-emerald-700">Resolved</p>
          <p className="mt-1 text-2xl font-black text-emerald-700">
            {data?.resolvedCount ?? 0}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {STATUS_TABS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setTab(s)}
            className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
              tab === s
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {humanizeEnum(s)}
          </button>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        {query.isLoading ? (
          <div className="h-28 animate-pulse rounded-xl bg-slate-100" />
        ) : !data || data.tickets.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-center">
            <LifeBuoy className="h-8 w-8 text-emerald-500" />
            <p className="mt-2 text-sm font-bold text-slate-800">
              Inbox clear — no tickets in this view!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.tickets.map((t) => {
              const draft = getDraft(t);
              return (
                <div key={t.id} className="space-y-3 py-5 first:pt-1 last:pb-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-700">
                        {t.ticketCode}
                      </span>
                      <span className="text-sm font-bold text-slate-900">
                        {t.subject}
                      </span>
                      <TicketStatusBadge status={t.status} />
                      <TicketPriorityBadge priority={t.priority} />
                      <TicketRoleBadge role={t.userRole} />
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {timeAgo(t.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    <strong className="text-slate-700">{t.userName}</strong> (
                    {t.userEmail}) · {humanizeEnum(t.category)}
                  </p>
                  <p className="rounded-xl border border-slate-200/70 bg-slate-50 p-3 text-xs text-slate-700">
                    {t.description}
                  </p>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                    <textarea
                      rows={2}
                      value={draft.reply}
                      onChange={(e) =>
                        setDrafts((d) => ({
                          ...d,
                          [t.id]: { ...draft, reply: e.target.value },
                        }))
                      }
                      placeholder="Write your official reply (emailed directly to user)..."
                      className="flex-1 rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-800 outline-none focus:border-indigo-400"
                    />
                    <div className="flex items-center gap-2">
                      <CustomDropdown
                        value={draft.status}
                        onChange={(v) =>
                          setDrafts((d) => ({
                            ...d,
                            [t.id]: { ...draft, status: v },
                          }))
                        }
                        options={REPLY_STATUS_OPTIONS}
                        className="w-36"
                        buttonClassName="h-9"
                        align="right"
                      />
                      <button
                        type="button"
                        disabled={
                          draft.reply.trim().length < 3 ||
                          replyMutation.isPending
                        }
                        onClick={() =>
                          replyMutation.mutate({
                            id: t.id,
                            status: draft.status,
                            reply: draft.reply,
                          })
                        }
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <Send className="h-3.5 w-3.5" /> Reply &amp; Notify
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
