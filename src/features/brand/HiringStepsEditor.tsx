import React, { useState } from "react";
import { Plus, X } from "lucide-react";

interface HiringStepsEditorProps {
  steps: string[];
  onChange: (next: string[]) => void;
  accentColor: string;
}

export const HiringStepsEditor: React.FC<HiringStepsEditorProps> = ({
  steps,
  onChange,
  accentColor,
}) => {
  const [input, setInput] = useState("");

  const addStep = () => {
    const val = input.trim();
    if (!val) return;
    onChange([...steps, val]);
    setInput("");
  };

  return (
    <div className="space-y-2.5">
      <label className="block text-xs font-bold text-slate-700">
        Hiring Process Steps ({steps.length})
      </label>

      <div className="space-y-2">
        {steps.map((step, idx) => (
          <div
            key={`${step}-${idx}`}
            className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="text-[11px] font-bold px-2 py-0.5 rounded-md text-white shrink-0"
                style={{ backgroundColor: accentColor }}
              >
                Step {idx + 1}
              </span>
              <span className="text-sm text-slate-800 truncate">{step}</span>
            </div>
            <button
              type="button"
              onClick={() => onChange(steps.filter((_, i) => i !== idx))}
              className="text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
              aria-label={`Remove step ${idx + 1}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addStep();
            }
          }}
          placeholder="Add interview round (e.g. System Design & Architecture)..."
          className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
        />
        <button
          type="button"
          onClick={addStep}
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </div>
    </div>
  );
};
