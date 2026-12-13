import React, { useEffect, useState } from "react";
import { ClipboardCheck, Play, Save } from "lucide-react";
import type {
  AddTaskPayload,
  HiredCandidateOnboardingRow,
} from "@/services/onboardingService";
import { OnboardingTaskRow } from "./OnboardingTaskRow";
import { AddOnboardingTaskForm } from "./AddOnboardingTaskForm";

interface OnboardingPlanDetailPanelProps {
  row: HiredCandidateOnboardingRow;
  busy: boolean;
  onStart: (applicationId: number) => void;
  onSaveMeta: (
    planId: number,
    startDate: string | null,
    welcomeNote: string,
  ) => void;
  onToggleTask: (
    planId: number,
    taskId: number,
    completed: boolean,
    note?: string,
  ) => void;
  onReviewTask: (
    planId: number,
    taskId: number,
    approved: boolean,
    reviewNote?: string,
  ) => void;
  onAddTask: (planId: number, payload: AddTaskPayload) => Promise<void>;
  onDeleteTask: (planId: number, taskId: number) => void;
  onViewAttachment: (planId: number, taskId: number) => void;
}

export const OnboardingPlanDetailPanel: React.FC<
  OnboardingPlanDetailPanelProps
> = ({
  row,
  busy,
  onStart,
  onSaveMeta,
  onToggleTask,
  onReviewTask,
  onAddTask,
  onDeleteTask,
  onViewAttachment,
}) => {
  const plan = row.plan;
  const [startDate, setStartDate] = useState(
    plan?.startDate ?? row.offerJoiningDate ?? "",
  );
  const [welcomeNote, setWelcomeNote] = useState(plan?.welcomeNote ?? "");

  useEffect(() => {
    setStartDate(plan?.startDate ?? row.offerJoiningDate ?? "");
    setWelcomeNote(plan?.welcomeNote ?? "");
  }, [plan?.id, row.applicationId]);

  if (!plan) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <ClipboardCheck className="mx-auto h-10 w-10 text-indigo-500" />
        <h2 className="mt-3 text-lg font-semibold text-slate-900">
          Start onboarding for {row.candidateName}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Creates a 6-task pre-boarding checklist (Documents, NDA, BGV, IT
          Setup, Orientation) and notifies the candidate.
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={() => onStart(row.applicationId)}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Play className="h-4 w-4" /> Start Onboarding Checklist
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {plan.candidateName}
          </h2>
          <p className="text-sm text-slate-500">{plan.jobTitle}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-indigo-600">
            {plan.progressPercent}%
          </div>
          <div className="text-xs text-slate-500">
            {plan.completedTasks} of {plan.totalTasks} tasks verified & ready
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Joining Date
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Welcome Note
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={welcomeNote}
              onChange={(e) => setWelcomeNote(e.target.value)}
              placeholder="Welcome note shown to candidate..."
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                onSaveMeta(plan.id, startDate || null, welcomeNote)
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Save className="h-3.5 w-3.5" /> Save
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        {plan.tasks.map((task) => (
          <OnboardingTaskRow
            key={task.id}
            task={task}
            canToggle
            canReview
            canDelete
            busy={busy}
            onToggle={(id, done, note) => onToggleTask(plan.id, id, done, note)}
            onReview={(id, approved, note) =>
              onReviewTask(plan.id, id, approved, note)
            }
            onViewAttachment={(id) => onViewAttachment(plan.id, id)}
            onDelete={(id) => onDeleteTask(plan.id, id)}
          />
        ))}
      </div>

      <AddOnboardingTaskForm
        busy={busy}
        onAdd={(payload) => onAddTask(plan.id, payload)}
      />
    </div>
  );
};
