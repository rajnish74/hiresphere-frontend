import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Bot,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import {
  hiringAgentService,
  type HiringAgentResponse,
} from "@/services/hiringAgentService";
import { getErrorMessage } from "@/lib/errors";
import { AgentDraftCard } from "./AgentDraftCard";

const GOAL_PRESETS = [
  "Shortlist top 3 candidates & draft interview invites",
  "Evaluate strongest backend, Python & SQL depth",
  "Identify key skill gaps before technical screening",
];

export const HiringAgentWorkflowCard: React.FC = () => {
  const [goal, setGoal] = useState("");
  const [runData, setRunData] = useState<HiringAgentResponse | null>(null);
  const [sentIds, setSentIds] = useState<Set<number>>(new Set());
  const [discardedIds, setDiscardedIds] = useState<Set<number>>(new Set());

  const runMutation = useMutation({
    mutationFn: (overrideGoal?: string) =>
      hiringAgentService.runWorkflow({
        goal: (overrideGoal ?? goal).trim() || undefined,
        maxCandidates: 3,
      }),
    onSuccess: (res) => {
      setRunData(res);
      setSentIds(new Set());
      setDiscardedIds(new Set());
      toast.success(
        `Agent finished 3 steps in ${(res.totalDurationMs / 1000).toFixed(1)}s — awaiting your approval.`,
      );
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Hiring agent run failed.")),
  });

  const sendMutation = useMutation({
    mutationFn: ({
      applicationId,
      subject,
      body,
    }: {
      applicationId: number;
      subject: string;
      body: string;
    }) => hiringAgentService.approveAndSend({ applicationId, subject, body }),
    onSuccess: (conf) => {
      setSentIds((prev) => new Set(prev).add(conf.applicationId));
      toast.success(
        `Outreach emailed to ${conf.candidateName} (${conf.recipientEmail})`,
      );
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not send outreach email.")),
  });

  const visibleDrafts = (runData?.drafts ?? []).filter(
    (d) => !discardedIds.has(d.applicationId),
  );

  return (
    <section className="space-y-4 rounded-2xl border border-violet-200/80 bg-gradient-to-br from-violet-50/40 via-white to-indigo-50/30 p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-xs">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-extrabold text-slate-900">
                Autonomous Hiring Agent
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                <ShieldCheck className="h-3 w-3" /> Human-in-the-Loop
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Retrieve → Evaluate → Draft outreach. Emails are never sent
              without your explicit approval.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={runMutation.isPending}
          onClick={() => runMutation.mutate(undefined)}
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl bg-violet-600 px-4 text-xs font-bold text-white shadow-xs hover:bg-violet-700 disabled:opacity-60"
        >
          {runMutation.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          {runMutation.isPending
            ? "Running 3-Step Agent..."
            : "Run Hiring Agent"}
        </button>
      </div>

      <input
        value={goal}
        onChange={(e) => setGoal(e.target.value)}
        placeholder="Describe your hiring goal (or leave blank for default top-3 shortlist + interview invites)..."
        className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs text-slate-800 outline-none focus:border-violet-400"
      />

      <div className="flex flex-wrap items-center gap-2">
        {GOAL_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            disabled={runMutation.isPending}
            onClick={() => {
              setGoal(preset);
              runMutation.mutate(preset);
            }}
            className="cursor-pointer rounded-full border border-violet-200 bg-white px-3 py-1 text-[11px] font-semibold text-violet-700 transition-colors hover:bg-violet-50 disabled:opacity-50"
          >
            {preset}
          </button>
        ))}
      </div>

      {runData && (
        <div className="space-y-4 pt-1">
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {runData.trace.map((st) => (
              <div
                key={st.stepNumber}
                className="rounded-xl border border-slate-200 bg-white p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-violet-700">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    Step {st.stepNumber} · {st.phase}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {st.durationMs}ms
                  </span>
                </div>
                <p className="mt-1 text-xs font-bold text-slate-900">
                  {st.title}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                  {st.summary}
                </p>
              </div>
            ))}
          </div>

          {visibleDrafts.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-500">
              All proposed drafts have been reviewed or discarded.
            </p>
          ) : (
            <div className="space-y-3">
              {visibleDrafts.map((d) => (
                <AgentDraftCard
                  key={d.applicationId}
                  draft={d}
                  isSending={sendMutation.isPending}
                  isSent={sentIds.has(d.applicationId)}
                  onApproveSend={(applicationId, subject, body) =>
                    sendMutation.mutate({ applicationId, subject, body })
                  }
                  onDiscard={(id) =>
                    setDiscardedIds((prev) => new Set(prev).add(id))
                  }
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
