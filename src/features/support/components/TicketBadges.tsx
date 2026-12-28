import React from "react";
import { humanizeEnum } from "@/lib/format";

const STATUS_CLS: Record<string, string> = {
  OPEN: "border-rose-200 bg-rose-50 text-rose-700",
  IN_PROGRESS: "border-amber-200 bg-amber-50 text-amber-800",
  RESOLVED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  CLOSED: "border-slate-200 bg-slate-100 text-slate-600",
};

const PRIORITY_CLS: Record<string, string> = {
  URGENT: "bg-rose-600 text-white",
  HIGH: "bg-amber-100 text-amber-800",
  NORMAL: "bg-sky-50 text-sky-700",
  LOW: "bg-slate-100 text-slate-600",
};

export const TicketStatusBadge: React.FC<{ status: string }> = ({ status }) => (
  <span
    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${STATUS_CLS[status] ?? STATUS_CLS.OPEN}`}
  >
    {humanizeEnum(status)}
  </span>
);

export const TicketPriorityBadge: React.FC<{ priority: string }> = ({
  priority,
}) => (
  <span
    className={`inline-flex rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${PRIORITY_CLS[priority] ?? PRIORITY_CLS.NORMAL}`}
  >
    {priority}
  </span>
);

export const TicketRoleBadge: React.FC<{ role: string }> = ({ role }) => (
  <span
    className={`inline-flex rounded-md border px-2 py-0.5 text-[10px] font-bold ${
      role === "RECRUITER"
        ? "border-violet-200 bg-violet-50 text-violet-700"
        : "border-indigo-200 bg-indigo-50 text-indigo-700"
    }`}
  >
    {humanizeEnum(role)}
  </span>
);
