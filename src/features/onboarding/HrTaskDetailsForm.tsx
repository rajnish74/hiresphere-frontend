import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  CustomDropdown,
  type DropdownOption,
} from "@/components/ui/CustomDropdown";
import type { OnboardingTask } from "@/services/onboardingService";

const BGV_STATUS_OPTIONS: DropdownOption[] = [
  { value: "Initiated", label: "Initiated" },
  { value: "In Progress", label: "In Progress" },
  { value: "Cleared", label: "Cleared" },
];

interface HrTaskDetailsFormProps {
  task: OnboardingTask;
  busy?: boolean;
  onComplete: (formattedDetails: string) => void;
  onCancel: () => void;
}

export const HrTaskDetailsForm: React.FC<HrTaskDetailsFormProps> = ({
  task,
  busy = false,
  onComplete,
  onCancel,
}) => {
  const [f1, setF1] = useState("");
  const [f2, setF2] = useState("");
  const [f3, setF3] = useState(task.category === "COMPLIANCE" ? "Cleared" : "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let parts: string[] = [];

    if (task.category === "COMPLIANCE") {
      if (f1.trim()) parts.push(`Vendor: ${f1.trim()}`);
      if (f2.trim()) parts.push(`Ref ID: ${f2.trim()}`);
      if (f3.trim()) parts.push(`BGV Status: ${f3.trim()}`);
    } else if (task.category === "IT_SETUP") {
      if (f1.trim()) parts.push(`Work Email: ${f1.trim()}`);
      if (f2.trim()) parts.push(`Device: ${f2.trim()}`);
      if (f3.trim()) parts.push(`Tracking: ${f3.trim()}`);
    } else if (task.category === "ORIENTATION") {
      if (f1.trim()) parts.push(`Schedule: ${f1.trim()}`);
      if (f2.trim()) parts.push(`Buddy: ${f2.trim()}`);
      if (f3.trim()) parts.push(`Link/Venue: ${f3.trim()}`);
    } else {
      if (f1.trim()) parts.push(f1.trim());
    }

    if (parts.length === 0) return;
    onComplete(parts.join(" · "));
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-2.5 space-y-2.5 rounded-lg border border-indigo-200/80 bg-indigo-50/40 p-3"
    >
      {task.category === "COMPLIANCE" && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <input
            type="text"
            required
            value={f1}
            onChange={(e) => setF1(e.target.value)}
            placeholder="Vendor (e.g., AuthBridge)"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            required
            value={f2}
            onChange={(e) => setF2(e.target.value)}
            placeholder="Ref ID (e.g., BGV-2026-441)"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
          />
          <CustomDropdown
            value={f3}
            onChange={setF3}
            options={BGV_STATUS_OPTIONS}
            placeholder="BGV Status"
            size="sm"
          />
        </div>
      )}

      {task.category === "IT_SETUP" && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <input
            type="email"
            required
            value={f1}
            onChange={(e) => setF1(e.target.value)}
            placeholder="Work Email (name@acme.com)"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            required
            value={f2}
            onChange={(e) => setF2(e.target.value)}
            placeholder="Device (e.g., MacBook Air M3)"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            value={f3}
            onChange={(e) => setF3(e.target.value)}
            placeholder="Courier AWB (optional)"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
          />
        </div>
      )}

      {task.category === "ORIENTATION" && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <input
            type="text"
            required
            value={f1}
            onChange={(e) => setF1(e.target.value)}
            placeholder="Date & Time (Dec 20, 10 AM)"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            required
            value={f2}
            onChange={(e) => setF2(e.target.value)}
            placeholder="Buddy Name (e.g., Aman Verma)"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            value={f3}
            onChange={(e) => setF3(e.target.value)}
            placeholder="Meet Link / Office Room"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
          />
        </div>
      )}

      {task.category === "DOCUMENTS" && (
        <input
          type="text"
          required
          value={f1}
          onChange={(e) => setF1(e.target.value)}
          placeholder="Enter HR completion details..."
          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
        />
      )}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={busy || !f1.trim()}
          className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <CheckCircle2 className="h-3.5 w-3.5" /> Save & Complete
        </button>
      </div>
    </form>
  );
};
