import React, { useState } from "react";
import {
  CheckCircle2,
  Circle,
  Trash2,
  Calendar,
  AlertTriangle,
  MessageSquare,
} from "lucide-react";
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

interface OnboardingTaskRowProps {
  task: OnboardingTask;
  canToggle: boolean;
  canDelete?: boolean;
  busy?: boolean;
  onToggle: (taskId: number, completed: boolean, note?: string) => void;
  onDelete?: (taskId: number) => void;
}

export const OnboardingTaskRow: React.FC<OnboardingTaskRowProps> = ({
  task,
  canToggle,
  canDelete = false,
  busy = false,
  onToggle,
  onDelete,
}) => {
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState("");
  const meta = CATEGORY_META[task.category];

  const handlePrimaryClick = () => {
    if (!canToggle || busy) return;
    if (task.completed) {
      onToggle(task.id, false);
    } else {
      onToggle(task.id, true, note.trim() || undefined);
      setNote("");
      setNoteOpen(false);
    }
  };

  return (
    <div
      className={`rounded-xl border p-3.5 transition-colors ${
        task.completed
          ? "border-emerald-200/80 bg-emerald-50/30"
          : task.overdue
            ? "border-rose-200 bg-rose-50/20"
            : "border-slate-200 bg-white"
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          disabled={!canToggle || busy}
          onClick={handlePrimaryClick}
          title={
            canToggle
              ? task.completed
                ? "Mark incomplete"
                : "Mark complete"
              : "Managed by HR / IT"
          }
          className={`mt-0.5 shrink-0 transition-colors ${
            canToggle
              ? "cursor-pointer hover:text-indigo-600"
              : "cursor-not-allowed opacity-50"
          }`}
        >
          {task.completed ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          ) : (
            <Circle className="h-5 w-5 text-slate-300" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-sm font-medium ${
                task.completed
                  ? "text-slate-500 line-through"
                  : "text-slate-900"
              }`}
            >
              {task.title}
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.badge}`}
            >
              {meta.label}
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              {task.ownerType === "CANDIDATE" ? "Candidate" : "HR / IT"}
            </span>
            {task.overdue && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                <AlertTriangle className="h-3 w-3" /> Overdue
              </span>
            )}
          </div>

          {task.description && (
            <p className="mt-1 text-xs text-slate-600">{task.description}</p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
            {task.dueDate && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3" /> Due {task.dueDate}
              </span>
            )}
            {task.completedAt && (
              <span className="text-emerald-700">
                Completed {new Date(task.completedAt).toLocaleDateString()}
              </span>
            )}
            {canToggle && !task.completed && (
              <button
                type="button"
                onClick={() => setNoteOpen((v) => !v)}
                className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
              >
                <MessageSquare className="h-3 w-3" />
                {noteOpen ? "Hide note" : "Add note & complete"}
              </button>
            )}
          </div>

          {task.completionNote && (
            <div className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 border border-slate-200/70">
              <span className="font-medium text-slate-500">Note:</span>{" "}
              {task.completionNote}
            </div>
          )}

          {noteOpen && !task.completed && canToggle && (
            <div className="mt-2.5 flex items-center gap-2">
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional note (e.g., Uploaded PAN & Aadhaar)..."
                maxLength={500}
                className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                disabled={busy}
                onClick={handlePrimaryClick}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                Mark Done
              </button>
            </div>
          )}
        </div>

        {canDelete && onDelete && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onDelete(task.id)}
            title="Delete task"
            className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};
