import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LifeBuoy, MessageSquareText, Send } from "lucide-react";
import { toast } from "sonner";
import { supportService } from "@/services/supportService";
import { getErrorMessage } from "@/lib/errors";
import { humanizeEnum, timeAgo } from "@/lib/format";
import {
  TicketPriorityBadge,
  TicketStatusBadge,
} from "../components/TicketBadges";

const CATEGORIES = [
  { value: "HIDDEN_JOB_APPEAL", label: "Hidden Job Appeal" },
  { value: "ACCOUNT_VERIFICATION", label: "Account & Verification" },
  { value: "BILLING_INVOICE", label: "Billing & Invoices" },
  { value: "TECHNICAL_ISSUE", label: "Technical / Bug Report" },
  { value: "OTHER", label: "General Question" },
];

const PRIORITIES = ["LOW", "NORMAL", "HIGH", "URGENT"];

export const SupportHelpPage: React.FC = () => {
  const qc = useQueryClient();
  const [category, setCategory] = useState("TECHNICAL_ISSUE");
  const [priority, setPriority] = useState("NORMAL");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");

  const query = useQuery({
    queryKey: ["support", "me"],
    queryFn: supportService.listMyTickets,
  });

  const submitMutation = useMutation({
    mutationFn: () =>
      supportService.createTicket({ category, priority, subject, description }),
    onSuccess: (t) => {
      toast.success(
        `Ticket ${t.ticketCode} submitted! Check your email for confirmation.`,
      );
      setSubject("");
      setDescription("");
      qc.invalidateQueries({ queryKey: ["support", "me"] });
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not submit ticket.")),
  });

  const canSubmit =
    subject.trim().length >= 4 && description.trim().length >= 10;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <LifeBuoy className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Help &amp; Support Center
          </h1>
          <p className="text-xs text-slate-500">
            Reach HireSphere Trust &amp; Support directly. You&apos;ll receive
            instant email updates on every reply.
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
        <h2 className="text-sm font-extrabold text-slate-900">
          Raise a New Support Ticket
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800 outline-none focus:border-indigo-400"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800 outline-none focus:border-indigo-400"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {humanizeEnum(p)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-slate-600">
            Subject
          </label>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief summary (e.g., Appeal for hidden SRE job posting)"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-800 outline-none focus:border-indigo-400"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-bold text-slate-600">
            Description
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Share details, job title, or invoice number so our team can resolve this quickly..."
            className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-800 outline-none focus:border-indigo-400"
          />
        </div>
        <button
          type="button"
          disabled={!canSubmit || submitMutation.isPending}
          onClick={() => submitMutation.mutate()}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          {submitMutation.isPending ? "Submitting..." : "Submit Support Ticket"}
        </button>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
        <div className="flex items-center gap-2">
          <MessageSquareText className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-extrabold text-slate-900">
            My Support Tickets
          </h2>
        </div>

        {query.isLoading ? (
          <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
        ) : !query.data || query.data.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-500">
            You haven&apos;t submitted any support tickets yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {query.data.map((t) => (
              <div key={t.id} className="space-y-2 py-4 first:pt-1 last:pb-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-indigo-700">
                      {t.ticketCode}
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      {t.subject}
                    </span>
                    <TicketStatusBadge status={t.status} />
                    <TicketPriorityBadge priority={t.priority} />
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {timeAgo(t.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{t.description}</p>
                {t.adminReply && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                      Support Team Reply
                    </p>
                    <p className="mt-1 whitespace-pre-line">{t.adminReply}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
