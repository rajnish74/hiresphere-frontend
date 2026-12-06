import React from "react";
import { Plus, Trash2 } from "lucide-react";
import type { ResumeEducation } from "../../types";

interface Props {
  items: ResumeEducation[];
  onChange: (items: ResumeEducation[]) => void;
}

const inputCls =
  "w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500";

export const EducationSection: React.FC<Props> = ({ items, onChange }) => {
  const updateItem = (id: string, patch: Partial<ResumeEducation>) =>
    onChange(items.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const addItem = () =>
    onChange([
      ...items,
      {
        id: `edu-${Date.now()}`,
        institution: "",
        degree: "",
        fieldOfStudy: "",
        startYear: "",
        endYear: "",
        grade: "",
      },
    ]);

  return (
    <div className="space-y-3">
      {items.map((ed, idx) => (
        <div
          key={ed.id}
          className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 space-y-2"
        >
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-bold text-slate-600">
              Education #{idx + 1}
            </span>
            <button
              type="button"
              onClick={() => onChange(items.filter((x) => x.id !== ed.id))}
              className="text-slate-400 hover:text-rose-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              className={inputCls}
              value={ed.institution}
              onChange={(e) =>
                updateItem(ed.id, { institution: e.target.value })
              }
              placeholder="University / College"
            />
            <input
              className={inputCls}
              value={ed.degree}
              onChange={(e) => updateItem(ed.id, { degree: e.target.value })}
              placeholder="Degree (e.g. B.Tech)"
            />
            <input
              className={inputCls}
              value={ed.fieldOfStudy}
              onChange={(e) =>
                updateItem(ed.id, { fieldOfStudy: e.target.value })
              }
              placeholder="Branch (e.g. Computer Science)"
            />
            <input
              className={inputCls}
              value={ed.grade}
              onChange={(e) => updateItem(ed.id, { grade: e.target.value })}
              placeholder="CGPA / Grade (e.g. 8.6 CGPA)"
            />
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={addItem}
        className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-700 cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5" /> Add Education
      </button>
    </div>
  );
};
