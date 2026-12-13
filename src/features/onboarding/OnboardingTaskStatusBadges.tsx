import React from "react";
import { AlertTriangle, Clock, Lock, RotateCcw } from "lucide-react";
import type {
  OnboardingTask,
  TaskCategory,
} from "@/services/onboardingService";

const CATEGORY_META: Record<TaskCategory, { label: string; badge: string }> = {
  DOCUMENTS: {
    label: "Documents",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
  },
  IT_SETUP: {
    label: "IT Setup",
    badge: "bg-purple-50 text-purple-700 border-purple-200",
  },
  COMPLIANCE: {
    label: "Compliance",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
  },
  ORIENTATION: {
    label: "Orientation",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

interface OnboardingTaskStatusBadgesProps {
  task: OnboardingTask;
}

export const OnboardingTaskStatusBadges: React.FC<
  OnboardingTaskStatusBadgesProps
> = ({ task }) => {
  const meta = CATEGORY_META[task.category];
  const isVerifiedLocked =
    task.requiresAttachment && task.reviewStatus === "VERIFIED";
  const isSubmitted =
    task.requiresAttachment && task.reviewStatus === "SUBMITTED";
  const isChangesRequested =
    task.requiresAttachment && task.reviewStatus === "CHANGES_REQUESTED";

  return (
    <>
      <span
        className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.badge}`}
      >
        {meta.label}
      </span>
      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
        {task.ownerType === "CANDIDATE" ? "Candidate" : "HR / IT"}
      </span>
      {isVerifiedLocked && (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
          <Lock className="h-3 w-3" /> Verified & Locked
        </span>
      )}
      {isSubmitted && (
        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
          <Clock className="h-3 w-3" /> Awaiting HR Review
        </span>
      )}
      {isChangesRequested && (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
          <RotateCcw className="h-3 w-3" /> Re-upload Requested
        </span>
      )}
      {task.requiresAttachment &&
        !task.hasAttachment &&
        !isChangesRequested &&
        !isVerifiedLocked && (
          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
            Proof Required
          </span>
        )}
      {task.overdue && !isSubmitted && (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
          <AlertTriangle className="h-3 w-3" /> Overdue
        </span>
      )}
    </>
  );
};
