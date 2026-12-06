import React from "react";
import { Plus, Trash2 } from "lucide-react";
import type { ResumeProject } from "../../types";

interface Props {
  items: ResumeProject[];
  onChange: (items: ResumeProject[]) => void;
}

const inputCls =
  "w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500";

export const ProjectsSection: React.FC<Props> = ({ items, onChange }) => {
  const updateItem = (id: string, patch: Partial<ResumeProject>) =>
    onChange(items.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const addItem = () =>
    onChange([
      ...items,
      { id: `proj-${Date.now()}`, title: "", techStack: "", description: "" },
    ]);

  return (
    <div className="space-y-3">
      {items.map((proj, idx) => (
        <div
          key={proj.id}
          className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-2"
        >
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-bold text-slate-600">
              Project #{idx + 1}
            </span>
            <button
              type="button"
              onClick={() => onChange(items.filter((x) => x.id !== proj.id))}
              className="text-slate-400 hover:text-rose-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              className={inputCls}
              value={proj.title}
              onChange={(e) => updateItem(proj.id, { title: e.target.value })}
              placeholder="Project Name"
            />
            <input
              className={inputCls}
              value={proj.techStack}
              onChange={(e) =>
                updateItem(proj.id, { techStack: e.target.value })
              }
              placeholder="Tech Stack (Java, React, Postgres)"
            />
          </div>
          <textarea
            rows={3}
            value={proj.description}
            onChange={(e) =>
              updateItem(proj.id, { description: e.target.value })
            }
            placeholder="One bullet per line with action verbs & metrics..."
            className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-900"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={addItem}
        className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-700 cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5" /> Add Project
      </button>
    </div>
  );
};
