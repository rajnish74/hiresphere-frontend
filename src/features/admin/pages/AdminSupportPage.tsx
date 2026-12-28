import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LifeBuoy, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { supportService } from "@/services/supportService";
import { getErrorMessage } from "@/lib/errors";
import { humanizeEnum } from "@/lib/format";
import { AdminTicketRow } from "../components/AdminTicketRow";

const STATUS_TABS = ["ALL", "OPEN", "IN_PROGRESS", "RESOLVED"];

export const AdminSupportPage: React.FC = () => {
  const qc = useQueryClient();
  const [tab, setTab] = useState("ALL");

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
      onDone: () => void;
    }) => supportService.adminReply(id, status, reply),
    onSuccess: (t, vars) => {
      vars.onDone();
      toast.success(`${t.ticketCode} updated to ${t.status} — user emailed!`);
      qc.invalidateQueries({ queryKey: ["admin", "support"] });
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not update ticket.")),
  });

  const data = query.data;

  const kpis = [
    {
      key: "OPEN",
      label: "Open Tickets",
      count: data?.openCount ?? 0,
      cls: "border-rose-200/70 bg-rose-50/40 text-rose-700",
      ring: "ring-2 ring-rose-400",
    },
    {
      key: "IN_PROGRESS",
      label: "In Progress",
      count: data?.inProgressCount ?? 0,
      cls: "border-amber-200/70 bg-amber-50/40 text-amber-800",
      ring: "ring-2 ring-amber-400",
    },
    {
      key: "RESOLVED",
      label: "Resolved",
      count: data?.resolvedCount ?? 0,
      cls: "border-emerald-200/70 bg-emerald-50/40 text-emerald-700",
      ring: "ring-2 ring-emerald-400",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Support Desk Inbox
          </h1>
          <p className="text-xs text-slate-500">
            Click any status card to filter, send official replies, and notify
            users automatically.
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

      {/* Clickable KPI Filter Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {kpis.map((k) => (
          <button
            key={k.key}
            type="button"
            onClick={() => setTab(tab === k.key ? "ALL" : k.key)}
            className={`cursor-pointer rounded-2xl border p-4 text-left transition-all hover:shadow-xs ${k.cls} ${
              tab === k.key ? k.ring : ""
            }`}
          >
            <p className="text-xs font-bold">{k.label}</p>
            <p className="mt-1 text-2xl font-black">{k.count}</p>
          </button>
        ))}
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
            {data.tickets.map((t) => (
              <AdminTicketRow
                key={t.id}
                ticket={t}
                isSubmitting={replyMutation.isPending}
                onReply={(id, status, reply, onDone) =>
                  replyMutation.mutate({ id, status, reply, onDone })
                }
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
