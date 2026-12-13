import React, { useEffect, useState } from "react";
import {
  ClipboardCheck,
  Play,
  CheckCircle2,
  Clock,
  Sparkles,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import {
  onboardingService,
  type AddTaskPayload,
  type HiredCandidateOnboardingRow,
  type OnboardingPlan,
} from "@/services/onboardingService";
import { OnboardingTaskRow } from "./OnboardingTaskRow";
import { AddOnboardingTaskForm } from "./AddOnboardingTaskForm";

export const RecruiterOnboardingPage: React.FC = () => {
  const [rows, setRows] = useState<HiredCandidateOnboardingRow[]>([]);
  const [selectedAppId, setSelectedAppId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [editStartDate, setEditStartDate] = useState("");
  const [editWelcome, setEditWelcome] = useState("");

  const loadHires = async () => {
    try {
      setLoading(true);
      const data = await onboardingService.listCompanyHires();
      setRows(data);
      if (data.length > 0 && selectedAppId === null) {
        setSelectedAppId(data[0].applicationId);
      }
    } catch {
      toast.error("Failed to load onboarding tracker");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadHires();
  }, []);

  const selectedRow =
    rows.find((r) => r.applicationId === selectedAppId) ?? rows[0] ?? null;
  const activePlan = selectedRow?.plan ?? null;

  useEffect(() => {
    setEditStartDate(
      activePlan?.startDate ?? selectedRow?.offerJoiningDate ?? "",
    );
    setEditWelcome(activePlan?.welcomeNote ?? "");
  }, [activePlan?.id, selectedRow?.applicationId]);

  const replacePlan = (updated: OnboardingPlan) => {
    setRows((prev) =>
      prev.map((r) =>
        r.applicationId === updated.applicationId ? { ...r, plan: updated } : r,
      ),
    );
  };

  const handleStart = async (applicationId: number) => {
    try {
      setBusy(true);
      const plan = await onboardingService.startOnboarding(applicationId);
      replacePlan(plan);
      setSelectedAppId(applicationId);
      toast.success("Onboarding checklist started with 6 default tasks");
    } catch {
      toast.error("Could not start onboarding");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveMeta = async () => {
    if (!activePlan) return;
    try {
      setBusy(true);
      const updated = await onboardingService.updatePlan(activePlan.id, {
        startDate: editStartDate || null,
        welcomeNote: editWelcome,
      });
      replacePlan(updated);
      toast.success("Joining date & welcome note saved");
    } catch {
      toast.error("Failed to update onboarding details");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleTask = async (
    taskId: number,
    completed: boolean,
    note?: string,
  ) => {
    if (!activePlan) return;
    try {
      setBusy(true);
      const updated = await onboardingService.toggleTaskAsRecruiter(
        activePlan.id,
        taskId,
        completed,
        note,
      );
      replacePlan(updated);
    } catch {
      toast.error("Failed to update task");
    } finally {
      setBusy(false);
    }
  };

  const handleAddTask = async (payload: AddTaskPayload) => {
    if (!activePlan) return;
    try {
      setBusy(true);
      const updated = await onboardingService.addTask(activePlan.id, payload);
      replacePlan(updated);
      toast.success("Custom task added");
    } catch {
      toast.error("Failed to add task");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    if (!activePlan) return;
    try {
      setBusy(true);
      const updated = await onboardingService.deleteTask(activePlan.id, taskId);
      replacePlan(updated);
      toast.success("Task removed");
    } catch {
      toast.error("Failed to delete task");
    } finally {
      setBusy(false);
    }
  };

  const totalHires = rows.length;
  const readyCount = rows.filter((r) => r.plan?.status === "COMPLETED").length;
  const inProgressCount = rows.filter(
    (r) => r.plan?.status === "IN_PROGRESS",
  ).length;
  const awaitingStartCount = rows.filter((r) => !r.plan).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
          <ClipboardCheck className="h-6 w-6 text-indigo-600" />
          Post-Hire Onboarding
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Track Day-1 readiness, documents, BGV, and IT setup for every hired
          candidate.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Total Hires</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {totalHires}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">In Progress</div>
          <div className="mt-1 text-2xl font-bold text-indigo-600">
            {inProgressCount}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">
            100% Day-1 Ready
          </div>
          <div className="mt-1 text-2xl font-bold text-emerald-600">
            {readyCount}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">
            Awaiting Start
          </div>
          <div className="mt-1 text-2xl font-bold text-amber-600">
            {awaitingStartCount}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading hired candidates...
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm font-medium text-slate-700">
            No hired candidates yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Once a candidate accepts an offer or is marked HIRED, their
            onboarding checklist appears here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Hired Candidates List */}
          <div className="space-y-3 lg:col-span-4">
            {rows.map((row) => {
              const isSelected =
                selectedRow?.applicationId === row.applicationId;
              return (
                <div
                  key={row.applicationId}
                  onClick={() => setSelectedAppId(row.applicationId)}
                  className={`cursor-pointer rounded-xl border p-4 transition-all ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-50/40 ring-1 ring-indigo-500"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-slate-900">
                        {row.candidateName}
                      </div>
                      <div className="truncate text-xs text-slate-500">
                        {row.jobTitle}
                      </div>
                    </div>
                    {row.plan ? (
                      row.plan.status === "COMPLETED" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" /> Ready
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                          <Clock className="h-3 w-3" />{" "}
                          {row.plan.progressPercent}%
                        </span>
                      )
                    ) : (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                        Not Started
                      </span>
                    )}
                  </div>

                  {row.plan ? (
                    <div className="mt-3">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-indigo-600 transition-all"
                          style={{ width: `${row.plan.progressPercent}%` }}
                        />
                      </div>
                      <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
                        <span>
                          {row.plan.completedTasks}/{row.plan.totalTasks} tasks
                        </span>
                        {row.plan.startDate && (
                          <span>Joins {row.plan.startDate}</span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleStart(row.applicationId);
                      }}
                      className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <Play className="h-3.5 w-3.5" /> Start Onboarding
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right: Active Plan Detail */}
          <div className="lg:col-span-8">
            {selectedRow && !activePlan ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                <ClipboardCheck className="mx-auto h-10 w-10 text-indigo-500" />
                <h2 className="mt-3 text-lg font-semibold text-slate-900">
                  Start onboarding for {selectedRow.candidateName}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Creates a 6-task pre-boarding checklist (Documents, NDA, BGV,
                  IT Setup, Orientation) and notifies the candidate.
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleStart(selectedRow.applicationId)}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  <Play className="h-4 w-4" /> Start Onboarding Checklist
                </button>
              </div>
            ) : activePlan ? (
              <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {activePlan.candidateName}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {activePlan.jobTitle}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-indigo-600">
                      {activePlan.progressPercent}%
                    </div>
                    <div className="text-xs text-slate-500">
                      {activePlan.completedTasks} of {activePlan.totalTasks}{" "}
                      tasks complete
                    </div>
                  </div>
                </div>

                {/* Joining Date & Welcome Note */}
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Joining Date
                    </label>
                    <input
                      type="date"
                      value={editStartDate}
                      onChange={(e) => setEditStartDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Welcome Note
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editWelcome}
                        onChange={(e) => setEditWelcome(e.target.value)}
                        placeholder="Welcome note shown to candidate..."
                        className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleSaveMeta()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Save className="h-3.5 w-3.5" /> Save
                      </button>
                    </div>
                  </div>
                </div>

                {/* Tasks */}
                <div className="space-y-2.5">
                  {activePlan.tasks.map((task) => (
                    <OnboardingTaskRow
                      key={task.id}
                      task={task}
                      canToggle
                      canDelete
                      busy={busy}
                      onToggle={(id, done, note) =>
                        void handleToggleTask(id, done, note)
                      }
                      onDelete={(id) => void handleDeleteTask(id)}
                    />
                  ))}
                </div>

                <AddOnboardingTaskForm busy={busy} onAdd={handleAddTask} />
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};
