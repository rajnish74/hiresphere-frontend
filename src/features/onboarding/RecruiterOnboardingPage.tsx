import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ClipboardCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  onboardingService,
  type AddTaskPayload,
  type HiredCandidateOnboardingRow,
  type OnboardingPlan,
} from "@/services/onboardingService";
import { OnboardingKpiStrip } from "./OnboardingKpiStrip";
import { HiredCandidateList } from "./HiredCandidateList";
import { OnboardingPlanDetailPanel } from "./OnboardingPlanDetailPanel";

export const RecruiterOnboardingPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedAppId, setSelectedAppId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const { data: rows = [], isLoading: loading } = useQuery({
    queryKey: ["recruiter", "onboarding"],
    queryFn: onboardingService.listCompanyHires,
    refetchInterval: 5000,
    refetchOnWindowFocus: true,
  });

  const selectedRow =
    rows.find((r) => r.applicationId === selectedAppId) ?? rows[0] ?? null;

  const replacePlan = (updated: OnboardingPlan) => {
    queryClient.setQueryData<HiredCandidateOnboardingRow[]>(
      ["recruiter", "onboarding"],
      (prev = []) =>
        prev.map((r) =>
          r.applicationId === updated.applicationId
            ? { ...r, plan: updated }
            : r,
        ),
    );
  };

  const runMutation = async (
    fn: () => Promise<OnboardingPlan>,
    successMsg?: string,
  ) => {
    try {
      setBusy(true);
      const updated = await fn();
      replacePlan(updated);
      if (successMsg) toast.success(successMsg);
    } catch {
      toast.error("Action failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2.5 text-2xl font-bold text-slate-900">
          <ClipboardCheck className="h-6 w-6 text-indigo-600" />
          Post-Hire Onboarding
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Track Day-1 readiness, documents, BGV, and IT setup for every hired
          candidate.
        </p>
      </div>

      <OnboardingKpiStrip rows={rows} />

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
          <div className="lg:col-span-4">
            <HiredCandidateList
              rows={rows}
              selectedAppId={selectedRow?.applicationId ?? null}
              busy={busy}
              onSelect={setSelectedAppId}
              onStart={(appId) => {
                setSelectedAppId(appId);
                void runMutation(
                  () => onboardingService.startOnboarding(appId),
                  "Onboarding checklist started with 6 default tasks",
                );
              }}
            />
          </div>

          <div className="lg:col-span-8">
            {selectedRow && (
              <OnboardingPlanDetailPanel
                row={selectedRow}
                busy={busy}
                onStart={(appId) =>
                  void runMutation(
                    () => onboardingService.startOnboarding(appId),
                    "Onboarding checklist started with 6 default tasks",
                  )
                }
                onSaveMeta={(planId, startDate, welcomeNote) =>
                  void runMutation(
                    () =>
                      onboardingService.updatePlan(planId, {
                        startDate,
                        welcomeNote,
                      }),
                    "Joining date & welcome note saved",
                  )
                }
                onToggleTask={(planId, taskId, done, note) =>
                  void runMutation(() =>
                    onboardingService.toggleTaskAsRecruiter(
                      planId,
                      taskId,
                      done,
                      note,
                    ),
                  )
                }
                onReviewTask={(planId, taskId, approved, reviewNote) =>
                  void runMutation(
                    () =>
                      onboardingService.reviewTask(
                        planId,
                        taskId,
                        approved,
                        reviewNote,
                      ),
                    approved
                      ? "Document verified & locked!"
                      : "Re-upload requested from candidate",
                  )
                }
                onAddTask={(planId, payload: AddTaskPayload) =>
                  runMutation(
                    () => onboardingService.addTask(planId, payload),
                    "Custom task added",
                  )
                }
                onDeleteTask={(planId, taskId) =>
                  void runMutation(
                    () => onboardingService.deleteTask(planId, taskId),
                    "Task removed",
                  )
                }
                onViewAttachment={(planId, taskId) =>
                  void onboardingService
                    .openTaskAttachment("recruiter", planId, taskId)
                    .catch(() => toast.error("Could not open attachment"))
                }
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
