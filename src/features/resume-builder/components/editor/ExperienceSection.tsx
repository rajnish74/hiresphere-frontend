import React from "react";
import { Plus, Trash2 } from "lucide-react";
import type { ResumeExperience } from "../../types";

interface Props {
  items: ResumeExperience[];
  onChange: (items: ResumeExperience[]) => void;
}

const inputCls =
  "w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500";

export const ExperienceSection: React.FC<Props> = ({ items, onChange }) => {
  const updateItem = (id: string, patch: Partial<ResumeExperience>) =>
    onChange(items.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const addItem = () =>
    onChange([
      ...items,
      {
        id: `exp-${Date.now()}`,
        company: "",
        title: "",
        location: "",
        startDate: "",
        endDate: "Present",
        bullets: "",
      },
    ]);

  return (
    <div className="space-y-3">
      {items.map((exp, idx) => (
        <div
          key={exp.id}
          className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-2"
        >
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-bold text-slate-600">
              Role #{idx + 1}
            </span>
            <button
              type="button"
              onClick={() => onChange(items.filter((x) => x.id !== exp.id))}
              className="text-slate-400 hover:text-rose-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              className={inputCls}
              value={exp.title}
              onChange={(e) => updateItem(exp.id, { title: e.target.value })}
              placeholder="Job Title"
            />
            <input
              className={inputCls}
              value={exp.company}
              onChange={(e) => updateItem(exp.id, { company: e.target.value })}
              placeholder="Company"
            />
            <input
              className={inputCls}
              value={exp.startDate}
              onChange={(e) =>
                updateItem(exp.id, { startDate: e.target.value })
              }
              placeholder="Start (e.g. Jan 2024)"
            />
            <input
              className={inputCls}
              value={exp.endDate}
              onChange={(e) => updateItem(exp.id, { endDate: e.target.value })}
              placeholder="End (e.g. Present)"
            />
          </div>
          <textarea
            rows={3}
            value={exp.bullets}
            onChange={(e) => updateItem(exp.id, { bullets: e.target.value })}
            placeholder="One achievement per line (e.g. Built REST APIs that reduced latency by 35%)"
            className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-900"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={addItem}
        className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-700 cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5" /> Add Experience
      </button>
    </div>
  );
};
