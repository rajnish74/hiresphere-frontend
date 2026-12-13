import React, { useState } from "react";
import { Plus } from "lucide-react";
import {
  CustomDropdown,
  type DropdownOption,
} from "@/components/ui/CustomDropdown";
import type {
  AddTaskPayload,
  TaskCategory,
  TaskOwner,
} from "@/services/onboardingService";

const CATEGORY_OPTIONS: DropdownOption[] = [
  { value: "DOCUMENTS", label: "Documents" },
  { value: "IT_SETUP", label: "IT Setup" },
  { value: "COMPLIANCE", label: "Compliance" },
  { value: "ORIENTATION", label: "Orientation" },
];

const OWNER_OPTIONS: DropdownOption[] = [
  {
    value: "CANDIDATE",
    label: "Candidate",
    sublabel: "New hire completes this item",
  },
  {
    value: "HR",
    label: "HR / IT Team",
    sublabel: "Internal team completes this item",
  },
];

interface AddOnboardingTaskFormProps {
  busy?: boolean;
  onAdd: (payload: AddTaskPayload) => Promise<void>;
}

export const AddOnboardingTaskForm: React.FC<AddOnboardingTaskFormProps> = ({
  busy = false,
  onAdd,
}) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<TaskCategory>("DOCUMENTS");
  const [ownerType, setOwnerType] = useState<TaskOwner>("CANDIDATE");
  const [dueDate, setDueDate] = useState("");
  const [requiresAttachment, setRequiresAttachment] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onAdd({
      title: title.trim(),
      description: description.trim() || undefined,
      category,
      ownerType,
      dueDate: dueDate || null,
      requiresAttachment:
        ownerType === "CANDIDATE" ? requiresAttachment : false,
    });
    setTitle("");
    setDescription("");
    setDueDate("");
    setRequiresAttachment(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
    >
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-600">
        Add Custom Onboarding Task
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <input
          type="text"
          required
          maxLength={200}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task title (e.g., Submit College Bonafide)"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none md:col-span-2"
        />

        <CustomDropdown
          value={category}
          onChange={(v) => setCategory(v as TaskCategory)}
          options={CATEGORY_OPTIONS}
          placeholder="Category"
          size="sm"
        />

        <CustomDropdown
          value={ownerType}
          onChange={(v) => setOwnerType(v as TaskOwner)}
          options={OWNER_OPTIONS}
          placeholder="Assigned To"
          size="sm"
        />

        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
        />

        <input
          type="text"
          maxLength={400}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short instructions (optional)"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {ownerType === "CANDIDATE" ? (
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={requiresAttachment}
              onChange={(e) => setRequiresAttachment(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Require candidate to upload a proof document (PDF/IMG)
          </label>
        ) : (
          <span />
        )}

        <button
          type="submit"
          disabled={busy || !title.trim()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" /> Add Task
        </button>
      </div>
    </form>
  );
};
