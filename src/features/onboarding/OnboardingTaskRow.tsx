import React, { useRef, useState } from "react";
import {
  CheckCircle2,
  Circle,
  Trash2,
  Calendar,
  MessageSquare,
  Upload,
  FileText,
  Clock,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
import type { OnboardingTask } from "@/services/onboardingService";
import { OnboardingTaskStatusBadges } from "./OnboardingTaskStatusBadges";
import { HrTaskDetailsForm } from "./HrTaskDetailsForm";

interface OnboardingTaskRowProps {
  task: OnboardingTask;
  canToggle: boolean;
  canUpload?: boolean;
  canReview?: boolean;
  canDelete?: boolean;
  busy?: boolean;
  onToggle: (taskId: number, completed: boolean, note?: string) => void;
  onUpload?: (taskId: number, file: File) => void;
  onReview?: (taskId: number, approved: boolean, reviewNote?: string) => void;
  onViewAttachment?: (taskId: number) => void;
  onDelete?: (taskId: number) => void;
}

export const OnboardingTaskRow: React.FC<OnboardingTaskRowProps> = ({
  task,
  canToggle,
  canUpload = false,
  canReview = false,
  canDelete = false,
  busy = false,
  onToggle,
  onUpload,
  onReview,
  onViewAttachment,
  onDelete,
}) => {
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState("");
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const isVerifiedLocked =
    task.requiresAttachment && task.reviewStatus === "VERIFIED";
  const isSubmitted =
    task.requiresAttachment && task.reviewStatus === "SUBMITTED";
  const isChangesRequested =
    task.requiresAttachment && task.reviewStatus === "CHANGES_REQUESTED";
  const checkboxInteractive =
    canToggle && !(canUpload && task.requiresAttachment);
  const isHrTask = task.ownerType === "HR";

  const handlePrimaryClick = () => {
    if (!checkboxInteractive || busy) return;
    if (task.completed) {
      onToggle(task.id, false);
      return;
    }
    // For HR tasks, open structured form instead of ticking empty
    if (isHrTask) {
      setNoteOpen(true);
      return;
    }
    onToggle(task.id, true, note.trim() || undefined);
    setNote("");
    setNoteOpen(false);
  };

  const containerTone = task.completed
    ? "border-emerald-200/80 bg-emerald-50/30"
    : isChangesRequested || task.overdue
      ? "border-rose-200 bg-rose-50/20"
      : isSubmitted
        ? "border-indigo-200 bg-indigo-50/20"
        : "border-slate-200 bg-white";

  const detailChips = task.completionNote
    ? task.completionNote.split(" · ").filter(Boolean)
    : [];

  return (
    <div
      className={`rounded-xl border p-3.5 transition-colors ${containerTone}`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          disabled={!checkboxInteractive || busy}
          onClick={handlePrimaryClick}
          className={`mt-0.5 shrink-0 transition-colors ${
            checkboxInteractive
              ? "cursor-pointer hover:text-indigo-600"
              : "cursor-not-allowed opacity-60"
          }`}
        >
          {task.completed ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          ) : isSubmitted ? (
            <Clock className="h-5 w-5 text-indigo-500" />
          ) : (
            <Circle className="h-5 w-5 text-slate-300" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-sm font-medium ${task.completed ? "text-slate-500 line-through" : "text-slate-900"}`}
            >
              {task.title}
            </span>
            <OnboardingTaskStatusBadges task={task} />
          </div>

          {task.description && (
            <p className="mt-1 text-xs text-slate-600">{task.description}</p>
          )}

          {isChangesRequested && task.reviewNote && (
            <div className="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs text-rose-800">
              <span className="font-semibold">HR Feedback:</span>{" "}
              {task.reviewNote}
            </div>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-2.5 text-[11px] text-slate-500">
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

            {canUpload && onUpload && !isVerifiedLocked && (
              <>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onUpload(task.id, f);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700 hover:bg-indigo-100"
                >
                  <Upload className="h-3 w-3" />
                  {task.hasAttachment
                    ? "Replace Proof"
                    : "Upload Proof (PDF/IMG)"}
                </button>
              </>
            )}

            {task.hasAttachment && onViewAttachment && (
              <button
                type="button"
                onClick={() => onViewAttachment(task.id)}
                className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                <FileText className="h-3 w-3" />
                View Proof: {task.attachmentFileName ?? "Document"}
              </button>
            )}

            {canReview &&
              onReview &&
              task.hasAttachment &&
              !isVerifiedLocked && (
                <>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onReview(task.id, true)}
                    className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-0.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <ShieldCheck className="h-3 w-3" /> Verify & Lock
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setRejectOpen((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <RotateCcw className="h-3 w-3" /> Request Re-upload
                  </button>
                </>
              )}

            {checkboxInteractive && !task.completed && (
              <button
                type="button"
                onClick={() => setNoteOpen((v) => !v)}
                className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
              >
                <MessageSquare className="h-3 w-3" />
                {noteOpen
                  ? "Hide form"
                  : isHrTask
                    ? "Fill HR details & complete"
                    : "Add note & complete"}
              </button>
            )}
          </div>

          {detailChips.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {detailChips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                >
                  {chip}
                </span>
              ))}
            </div>
          )}

          {rejectOpen && canReview && onReview && (
            <div className="mt-2.5 flex items-center gap-2">
              <input
                type="text"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Reason (e.g., PAN scan blurry, please upload clear PDF)..."
                maxLength={500}
                className="flex-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs focus:border-rose-500 focus:outline-none"
              />
              <button
                type="button"
                disabled={busy || !rejectReason.trim()}
                onClick={() => {
                  onReview(task.id, false, rejectReason.trim());
                  setRejectReason("");
                  setRejectOpen(false);
                }}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                Send Request
              </button>
            </div>
          )}

          {noteOpen &&
            !task.completed &&
            checkboxInteractive &&
            (isHrTask ? (
              <HrTaskDetailsForm
                task={task}
                busy={busy}
                onComplete={(formatted) => {
                  onToggle(task.id, true, formatted);
                  setNoteOpen(false);
                }}
                onCancel={() => setNoteOpen(false)}
              />
            ) : (
              <div className="mt-2.5 flex items-center gap-2">
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional note..."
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
            ))}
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
