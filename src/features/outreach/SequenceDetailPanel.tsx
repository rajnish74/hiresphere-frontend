import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  FastForward,
  Loader2,
  Mail,
  Pause,
  Play,
  Send,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { outreachService } from "@/services/outreachService";
import type { OutreachSequence } from "@/services/outreachService";

interface SequenceDetailPanelProps {
  sequence: OutreachSequence;
}

const ENROLL_BADGE: Record<string, string> = {
  ACTIVE: "bg-indigo-50 text-indigo-700 border-indigo-200",
  REPLIED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  COMPLETED: "bg-slate-100 text-slate-700 border-slate-200",
  PAUSED: "bg-amber-50 text-amber-700 border-amber-200",
  STOPPED: "bg-rose-50 text-rose-700 border-rose-200",
};

export const SequenceDetailPanel: React.FC<SequenceDetailPanelProps> = ({
  sequence,
}) => {
  const queryClient = useQueryClient();
  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");

  const { data: enrollments = [], isLoading } = useQuery({
    queryKey: ["outreach-enrollments", sequence.id],
    queryFn: () => outreachService.listEnrollments(sequence.id),
    refetchInterval: 15000,
  });

  const refreshAll = () => {
    void queryClient.invalidateQueries({
      queryKey: ["outreach-enrollments", sequence.id],
    });
    void queryClient.invalidateQueries({ queryKey: ["outreach-sequences"] });
  };

  const enrollMutation = useMutation({
    mutationFn: () =>
      outreachService.enrollCandidate(sequence.id, {
        candidateName: candidateName.trim(),
        candidateEmail: candidateEmail.trim(),
      }),
    onSuccess: () => {
      setCandidateName("");
      setCandidateEmail("");
      toast.success("Candidate enrolled! Step 1 queued for dispatch.");
      refreshAll();
    },
    onError: () =>
      toast.error("Could not enroll candidate (check email or duplicates)."),
  });

  const dispatchMutation = useMutation({
    mutationFn: (forceNextStep: boolean) =>
      outreachService.dispatchNow(sequence.id, forceNextStep),
    onSuccess: (res) => {
      toast.success(`Dispatched ${res.dispatched} email(s) — check Email Logs & candidate inbox!`);
      refreshAll();
    },
    onError: () =>
      toast.error("Could not dispatch emails (is sequence active?)."),
  });

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: number;
      status: "ACTIVE" | "PAUSED" | "REPLIED" | "STOPPED";
    }) => outreachService.updateEnrollmentStatus(id, status),
    onSuccess: () => {
      toast.success("Enrollment status updated");
      refreshAll();
    },
  });

  const replyRate =
    sequence.enrolledCount > 0
      ? Math.round((sequence.repliedCount / sequence.enrolledCount) * 100)
      : 0;

  return (
    <div className="space-y-5">
      {/* Header + Dispatch Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              {sequence.name}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{sequence.jobTitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={dispatchMutation.isPending}
              onClick={() => dispatchMutation.mutate(false)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
            >
              {dispatchMutation.isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              Send Due Now
            </button>
            <button
              type="button"
              disabled={dispatchMutation.isPending}
              onClick={() => dispatchMutation.mutate(true)}
              title="Trigger next follow-up step immediately for demo testing"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5" />
              Force Next Step
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
            <p className="text-[11px] font-semibold text-slate-400">Enrolled</p>
            <p className="text-lg font-black text-slate-900">
              {sequence.enrolledCount}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
            <p className="text-[11px] font-semibold text-slate-400">
              Emails Sent
            </p>
            <p className="text-lg font-black text-indigo-700">
              {sequence.emailsSentCount}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
            <p className="text-[11px] font-semibold text-slate-400">Replied</p>
            <p className="text-lg font-black text-emerald-700">
              {sequence.repliedCount}{" "}
              <span className="text-xs font-semibold text-slate-400">
                ({replyRate}%)
              </span>
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
            <p className="text-[11px] font-semibold text-slate-400">
              Completed
            </p>
            <p className="text-lg font-black text-slate-900">
              {sequence.completedCount}
            </p>
          </div>
        </div>

        {/* Step Cadence Preview */}
        <div className="flex flex-wrap gap-2 pt-1">
          {sequence.steps.map((step) => (
            <div
              key={step.id}
              className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs"
            >
              <span className="font-extrabold text-slate-800">
                Step {step.stepOrder}
              </span>
              <span className="text-slate-400 mx-1.5">·</span>
              <span className="text-indigo-600 font-semibold">
                {step.delayDays === 0 ? "Immediate" : `+${step.delayDays}d`}
              </span>
              <p className="text-[11px] text-slate-500 truncate max-w-[220px]">
                {step.subjectTemplate}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Enroll Candidate Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <UserPlus className="w-3.5 h-3.5 text-indigo-600" />
          Enroll Candidate
        </h3>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={candidateName}
            onChange={(e) => setCandidateName(e.target.value)}
            placeholder="Candidate full name (e.g. Aarav Sharma)"
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
          />
          <input
            type="email"
            value={candidateEmail}
            onChange={(e) => setCandidateEmail(e.target.value)}
            placeholder="candidate@example.com"
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
          />
          <button
            type="button"
            disabled={
              enrollMutation.isPending ||
              !candidateName.trim() ||
              !candidateEmail.trim()
            }
            onClick={() => enrollMutation.mutate()}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold cursor-pointer shrink-0"
          >
            Enroll
          </button>
        </div>
      </div>

      {/* Enrolled Candidates List */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
          Enrolled Candidates ({enrollments.length})
        </h3>
        {isLoading ? (
          <div className="py-8 flex justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
          </div>
        ) : enrollments.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 space-y-1">
            <Mail className="w-6 h-6 mx-auto text-slate-300" />
            <p>No candidates enrolled yet. Add someone above to start.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {enrollments.map((en) => (
              <div
                key={en.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900">
                    {en.candidateName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {en.candidateEmail} · Step {en.currentStepOrder} /{" "}
                    {en.totalSteps}
                  </p>
                  {en.replyMessage && (
                    <div className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-950">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                        Candidate Reply{en.repliedAt ? ` · ${new Date(en.repliedAt).toLocaleString()}` : ""}
                      </p>
                      <p className="mt-0.5 whitespace-pre-wrap leading-relaxed">{en.replyMessage}</p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      ENROLL_BADGE[en.status] ?? ENROLL_BADGE.COMPLETED
                    }`}
                  >
                    {en.status}
                  </span>

                  {en.status === "ACTIVE" && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          statusMutation.mutate({
                            id: en.id,
                            status: "REPLIED",
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-bold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Replied
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          statusMutation.mutate({ id: en.id, status: "PAUSED" })
                        }
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer"
                        title="Pause"
                      >
                        <Pause className="w-3 h-3" />
                      </button>
                    </>
                  )}

                  {en.status === "PAUSED" && (
                    <button
                      type="button"
                      onClick={() =>
                        statusMutation.mutate({ id: en.id, status: "ACTIVE" })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[11px] font-bold cursor-pointer"
                    >
                      <Play className="w-3 h-3" /> Resume
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
