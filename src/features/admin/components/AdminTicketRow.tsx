import React, { useState } from "react";
import { CheckCircle2, MessageSquareReply, Send } from "lucide-react";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import type { SupportTicketDto } from "@/services/supportService";
import { humanizeEnum, timeAgo } from "@/lib/format";
import {
  TicketPriorityBadge,
  TicketRoleBadge,
  TicketStatusBadge,
} from "@/features/support/components/TicketBadges";

const REPLY_STATUS_OPTIONS = [
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "CLOSED", label: "Closed" },
];

interface Props {
  ticket: SupportTicketDto;
  isSubmitting: boolean;
  onReply: (
    id: number,
    status: string,
    reply: string,
    onDone: () => void,
  ) => void;
}

export const AdminTicketRow: React.FC<Props> = ({
  ticket: t,
  isSubmitting,
  onReply,
}) => {
  const isClosed = t.status === "RESOLVED" || t.status === "CLOSED";
  const [showComposer, setShowComposer] = useState(!isClosed);
  const [reply, setReply] = useState("");
  const [nextStatus, setNextStatus] = useState(
    t.status === "CLOSED" ? "CLOSED" : "RESOLVED",
  );

  const handleSend = () => {
    if (reply.trim().length < 3) return;
    onReply(t.id, nextStatus, reply.trim(), () => {
      setReply("");
      if (nextStatus === "RESOLVED" || nextStatus === "CLOSED") {
        setShowComposer(false);
      }
    });
  };

  return (
    <div className="space-y-3 py-5 first:pt-1 last:pb-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-bold text-indigo-700">
            {t.ticketCode}
          </span>
          <span className="text-sm font-bold text-slate-900">{t.subject}</span>
          <TicketStatusBadge status={t.status} />
          <TicketPriorityBadge priority={t.priority} />
          <TicketRoleBadge role={t.userRole} />
        </div>
        <span className="text-[11px] text-slate-400">
          {timeAgo(t.createdAt)}
        </span>
      </div>

      <p className="text-xs text-slate-500">
        <strong className="text-slate-700">{t.userName}</strong> ({t.userEmail})
        · {humanizeEnum(t.category)}
      </p>

      <p className="rounded-xl border border-slate-200/70 bg-slate-50 p-3 text-xs text-slate-700">
        {t.description}
      </p>

      {t.adminReply && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" /> Last Sent Reply
            </span>
            <span className="text-[10px] text-emerald-700/80">
              {t.resolvedByEmail || "Support Team"} · {timeAgo(t.updatedAt)}
            </span>
          </div>
          <p className="mt-1 whitespace-pre-line">{t.adminReply}</p>
        </div>
      )}

      {!showComposer ? (
        <button
          type="button"
          onClick={() => setShowComposer(true)}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
        >
          <MessageSquareReply className="h-3.5 w-3.5" /> Send Follow-up / Update
          Status
        </button>
      ) : (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <textarea
            rows={2}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Write a new reply (emailed directly to user)..."
            className="flex-1 rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-800 outline-none focus:border-indigo-400"
          />
          <div className="flex items-center gap-2">
            <CustomDropdown
              value={nextStatus}
              onChange={setNextStatus}
              options={REPLY_STATUS_OPTIONS}
              className="w-36"
              buttonClassName="h-9"
              align="right"
            />
            <button
              type="button"
              disabled={reply.trim().length < 3 || isSubmitting}
              onClick={handleSend}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" /> Reply &amp; Notify
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
