import React, { useState } from "react";

import { Plus, GraduationCap, Trash2, Calendar, X } from "lucide-react";

import { Button } from "@/components/ui/Button";

import { ConfirmationModal } from "@/components/common/ConfirmationModal";

export interface EducationItem {
  id?: number;
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startYear: number;
  endYear?: number;
  grade?: string;
}

interface EducationTabProps {
  educations: EducationItem[];
  onAdd: (edu: EducationItem) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export const EducationTab: React.FC<EducationTabProps> = ({
  educations,
  onAdd,
  onDelete,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [form, setForm] = useState<EducationItem>({
    institution: "",
    degree: "",
    fieldOfStudy: "",
    startYear: 2020,
    endYear: 2024,
    grade: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.institution || !form.degree || !form.startYear) return;

    setIsSubmitting(true);

    try {
      await onAdd(form);

      setForm({
        institution: "",
        degree: "",
        fieldOfStudy: "",
        startYear: 2020,
        endYear: 2024,
        grade: "",
      });

      setShowAddForm(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (deleteTargetId === null) return;

    setIsDeleting(true);

    try {
      await onDelete(deleteTargetId);
      setDeleteTargetId(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Education Details
          </h2>

          <p className="text-xs text-slate-500">
            Add your university degrees, diplomas and academic background.
          </p>
        </div>

        {!showAddForm && (
          <Button
            size="sm"
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Education</span>
          </Button>
        )}
      </div>

      {/* Add Education Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-4 animate-in fade-in"
        >
          <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              New Education
            </h3>

            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                College / University *
              </label>

              <input
                type="text"
                required
                value={form.institution}
                onChange={(e) =>
                  setForm({ ...form, institution: e.target.value })
                }
                placeholder="e.g. IIT Delhi, NIT Patna"
                className="w-full h-10 px-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Degree *
              </label>

              <input
                type="text"
                required
                value={form.degree}
                onChange={(e) => setForm({ ...form, degree: e.target.value })}
                placeholder="e.g. B.Tech, BCA, M.Sc"
                className="w-full h-10 px-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Field of Study
              </label>

              <input
                type="text"
                value={form.fieldOfStudy}
                onChange={(e) =>
                  setForm({ ...form, fieldOfStudy: e.target.value })
                }
                placeholder="e.g. Computer Science & Engineering"
                className="w-full h-10 px-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Grade / CGPA
              </label>

              <input
                type="text"
                value={form.grade}
                onChange={(e) => setForm({ ...form, grade: e.target.value })}
                placeholder="e.g. 8.5 CGPA or First Class"
                className="w-full h-10 px-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Start Year *
                </label>

                <input
                  type="number"
                  required
                  min={1950}
                  max={2100}
                  value={form.startYear}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      startYear: Number(e.target.value),
                    })
                  }
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  End Year
                </label>

                <input
                  type="number"
                  min={1950}
                  max={2100}
                  value={form.endYear || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      endYear: Number(e.target.value),
                    })
                  }
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowAddForm(false)}
            >
              Cancel
            </Button>

            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save Education"}
            </Button>
          </div>
        </form>
      )}

      {/* Education List */}
      <div className="space-y-3">
        {educations.length === 0 ? (
          <div className="p-8 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
            <GraduationCap className="w-8 h-8 text-slate-300 mx-auto mb-2" />

            <p className="text-xs font-bold text-slate-700">
              No education background added yet
            </p>

            <p className="text-[11px] text-slate-400 mt-0.5">
              Click "Add Education" above to add your academic degrees (+15%
              score).
            </p>
          </div>
        ) : (
          educations.map((edu) => (
            <div
              key={edu.id}
              className="p-4 rounded-xl border border-slate-200/80 bg-white flex items-start justify-between gap-4 hover:border-primary-200 transition"
            >
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-900">
                  {edu.degree}
                </h4>

                <p className="text-xs font-semibold text-primary-600">
                  {edu.institution}
                </p>

                <div className="flex items-center gap-3 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {edu.startYear} – {edu.endYear || "Present"}
                  </span>

                  {edu.fieldOfStudy && <span>• {edu.fieldOfStudy}</span>}

                  {edu.grade && (
                    <span className="text-emerald-600 font-semibold">
                      • Grade: {edu.grade}
                    </span>
                  )}
                </div>
              </div>

              {edu.id && (
                <button
                  type="button"
                  onClick={() => setDeleteTargetId(edu.id!)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                  title="Delete education"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteTargetId !== null}
        title="Delete Education Record?"
        description="Are you sure you want to remove this academic degree? This will affect your profile strength and cannot be undone."
        confirmLabel="Delete Record"
        cancelLabel="Keep Record"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
