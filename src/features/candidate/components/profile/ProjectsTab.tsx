import React, { useState } from "react";

import { Plus, Code2, Trash2, ExternalLink, X } from "lucide-react";

import { Button } from "@/components/ui/Button";

import { ConfirmationModal } from "@/components/common/ConfirmationModal";

const GithubIcon: React.FC<{ className?: string }> = ({
  className = "w-3.5 h-3.5",
}) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
    />
  </svg>
);

export interface ProjectItem {
  id?: number;
  title: string;
  description?: string;
  techStack?: string;
  projectUrl?: string;
  repoUrl?: string;
}

interface ProjectsTabProps {
  projects: ProjectItem[];
  onAdd: (project: ProjectItem) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export const ProjectsTab: React.FC<ProjectsTabProps> = ({
  projects,
  onAdd,
  onDelete,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [form, setForm] = useState<ProjectItem>({
    title: "",
    description: "",
    techStack: "",
    projectUrl: "",
    repoUrl: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.title) return;

    setIsSubmitting(true);

    try {
      await onAdd(form);

      setForm({
        title: "",
        description: "",
        techStack: "",
        projectUrl: "",
        repoUrl: "",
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
            Featured Projects
          </h2>

          <p className="text-xs text-slate-500">
            Showcase your portfolio, GitHub repositories and production apps.
          </p>
        </div>

        {!showAddForm && (
          <Button
            size="sm"
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Project</span>
          </Button>
        )}
      </div>

      {/* Add Project Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-4 animate-in fade-in"
        >
          <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              New Project
            </h3>

            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Project Title *
              </label>

              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. HireSphere Recruitment Engine"
                className="w-full h-10 px-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Tech Stack
              </label>

              <input
                type="text"
                value={form.techStack}
                onChange={(e) =>
                  setForm({ ...form, techStack: e.target.value })
                }
                placeholder="e.g. React 19, TypeScript, Spring Boot, PostgreSQL, Docker"
                className="w-full h-10 px-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Live Demo URL
                </label>

                <input
                  type="url"
                  value={form.projectUrl}
                  onChange={(e) =>
                    setForm({ ...form, projectUrl: e.target.value })
                  }
                  placeholder="https://myproject.com"
                  className="w-full h-10 px-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  GitHub / Repo URL
                </label>

                <input
                  type="url"
                  value={form.repoUrl}
                  onChange={(e) =>
                    setForm({ ...form, repoUrl: e.target.value })
                  }
                  placeholder="https://github.com/username/project"
                  className="w-full h-10 px-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Description
              </label>

              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Key architecture decisions, scale and user problem solved..."
                className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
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
              {isSubmitting ? "Saving..." : "Save Project"}
            </Button>
          </div>
        </form>
      )}

      {/* Projects List */}
      <div className="space-y-3">
        {projects.length === 0 ? (
          <div className="p-8 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
            <Code2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />

            <p className="text-xs font-bold text-slate-700">
              No projects added yet
            </p>

            <p className="text-[11px] text-slate-400 mt-0.5">
              Click "Add Project" above to showcase GitHub repos and production
              apps.
            </p>
          </div>
        ) : (
          projects.map((proj) => (
            <div
              key={proj.id}
              className="p-4 rounded-xl border border-slate-200/80 bg-white flex items-start justify-between gap-4 hover:border-primary-200 transition"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-3">
                  <h4 className="text-sm font-bold text-slate-900">
                    {proj.title}
                  </h4>

                  <div className="flex items-center gap-2">
                    {proj.projectUrl && (
                      <a
                        href={proj.projectUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-primary-600 hover:underline"
                      >
                        Live Demo <ExternalLink className="w-3 h-3" />
                      </a>
                    )}

                    {proj.repoUrl && (
                      <a
                        href={proj.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-slate-900"
                      >
                        <GithubIcon className="w-3 h-3 text-slate-700" />
                        <span>Code</span>
                      </a>
                    )}
                  </div>
                </div>

                {proj.techStack && (
                  <p className="text-xs font-semibold text-slate-500">
                    Tech: {proj.techStack}
                  </p>
                )}

                {proj.description && (
                  <p className="text-xs text-slate-600 leading-relaxed mt-1">
                    {proj.description}
                  </p>
                )}
              </div>

              {proj.id && (
                <button
                  type="button"
                  onClick={() => setDeleteTargetId(proj.id!)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                  title="Delete project"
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
        title="Delete Project Showcase?"
        description="Are you sure you want to remove this project from your profile portfolio? This action cannot be undone."
        confirmLabel="Delete Project"
        cancelLabel="Keep Project"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
