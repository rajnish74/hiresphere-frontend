import React, { useState } from "react";
import {
  ClipboardCheck,
  Calendar,
  Building2,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  onboardingService,
  type OnboardingPlan,
} from "@/services/onboardingService";
import { OnboardingTaskRow } from "./OnboardingTaskRow";

export const CandidateOnboardingPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const { data: plans = [], isLoading: loading } = useQuery({
    queryKey: ["candidate", "onboarding"],
    queryFn: onboardingService.listCandidatePlans,
    refetchInterval: 5000,
    refetchOnWindowFocus: true,
  });

  const activePlan =
    plans.find((p) => p.id === selectedPlanId) ?? plans[0] ?? null;

  const replacePlan = (updated: OnboardingPlan) => {
    queryClient.setQueryData<OnboardingPlan[]>(
      ["candidate", "onboarding"],
      (prev = []) => prev.map((p) => (p.id === updated.id ? updated : p)),
    );
  };

  const handleToggle = async (
    taskId: number,
    completed: boolean,
    note?: string,
  ) => {
    if (!activePlan) return;

    try {
      setBusy(true);

      const updated = await onboardingService.toggleTaskAsCandidate(
        activePlan.id,
        taskId,
        completed,
        note,
      );

      replacePlan(updated);

      toast.success(
        completed ? "Task marked complete!" : "Task marked incomplete",
      );
    } catch {
      toast.error("Could not update task");
    } finally {
      setBusy(false);
    }
  };

  const handleUpload = async (taskId: number, file: File) => {
    if (!activePlan) return;

    try {
      setBusy(true);

      const updated = await onboardingService.uploadTaskAttachment(
        activePlan.id,
        taskId,
        file,
      );

      replacePlan(updated);

      toast.success("Document uploaded & task completed!");
    } catch {
      toast.error("Could not upload document");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 text-center text-sm text-slate-500">
        Loading your onboarding checklists...
      </div>
    );
  }

  if (!activePlan) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-10">
          <Sparkles className="mx-auto h-10 w-10 text-indigo-400" />
          <h1 className="mt-3 text-xl font-bold text-slate-900">
            No Active Onboarding Yet
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Once you accept an offer and a company starts your onboarding, your
            Day-1 pre-boarding checklist will appear here.
          </p>
        </div>
      </div>
    );
  }

  const myTasks = activePlan.tasks.filter((t) => t.ownerType === "CANDIDATE");

  const hrTasks = activePlan.tasks.filter((t) => t.ownerType === "HR");

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <ClipboardCheck className="h-6 w-6 text-indigo-600" />
            Pre-Boarding & Day-1 Checklist
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Complete your action items before joining and track HR/IT setup in
            real time.
          </p>
        </div>

        {plans.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {plans.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPlanId(p.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  p.id === activePlan.id
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {p.companyName} · {p.jobTitle}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Welcome & Overall Progress Banner */}
      <div className="rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-white to-violet-50 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-indigo-600">
              <Building2 className="h-3.5 w-3.5" />
              {activePlan.companyName}
            </div>

            <h2 className="mt-1 text-xl font-bold text-slate-900">
              {activePlan.jobTitle}
            </h2>

            {activePlan.welcomeNote && (
              <p className="mt-2 max-w-2xl text-sm text-slate-700">
                {activePlan.welcomeNote}
              </p>
            )}

            {activePlan.startDate && (
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700 border border-slate-200">
                <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                Target Joining Date: {activePlan.startDate}
              </div>
            )}
          </div>

          <div className="text-right">
            <div className="inline-flex items-center gap-1.5 text-3xl font-bold text-indigo-600">
              {activePlan.status === "COMPLETED" && (
                <CheckCircle2 className="h-7 w-7 text-emerald-600" />
              )}
              {activePlan.progressPercent}%
            </div>
            <div className="text-xs text-slate-500">
              {activePlan.completedTasks} of {activePlan.totalTasks} tasks ready
            </div>
          </div>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${activePlan.progressPercent}%` }}
          />
        </div>
      </div>

      {/* Candidate Action Items */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
          Your Action Items ({myTasks.filter((t) => t.completed).length}/
          {myTasks.length})
        </h3>

        <div className="space-y-2.5">
          {myTasks.map((task) => (
            <OnboardingTaskRow
              key={task.id}
              task={task}
              canToggle
              canUpload
              busy={busy}
              onToggle={(id, done, note) => void handleToggle(id, done, note)}
              onUpload={(id, file) => void handleUpload(id, file)}
              onViewAttachment={(id) =>
                void onboardingService.openTaskAttachment(
                  "candidate",
                  activePlan.id,
                  id,
                )
              }
            />
          ))}
        </div>
      </section>

      {/* HR & IT Setup Progress (Read-only for Candidate) */}
      {hrTasks.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            HR & IT Setup Progress ({hrTasks.filter((t) => t.completed).length}/
            {hrTasks.length})
          </h3>

          <div className="space-y-2.5">
            {hrTasks.map((task) => (
              <OnboardingTaskRow
                key={task.id}
                task={task}
                canToggle={false}
                onToggle={() => undefined}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
