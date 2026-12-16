import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Loader2, Plus, Sparkles, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { outreachService } from "@/services/outreachService";
import type { StepInput } from "@/services/outreachService";

interface CreateSequenceModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const DEFAULT_STEPS: StepInput[] = [
  {
    delayDays: 0,
    subjectTemplate: "{{jobTitle}} at {{companyName}} — quick intro",
    bodyTemplate:
      "Hi {{candidateName}},\n\nI loved your background and wanted to share our {{jobTitle}} opening at {{companyName}}. Would you be open to a quick 15-min chat this week?",
  },
  {
    delayDays: 3,
    subjectTemplate: "Re: {{jobTitle}} at {{companyName}}",
    bodyTemplate:
      "Hi {{candidateName}},\n\nJust floating this back to the top of your inbox. Happy to share the role scope and compensation range upfront if you're curious.",
  },
];

export const CreateSequenceModal: React.FC<CreateSequenceModalProps> = ({
  onClose,
  onCreated,
}) => {
  const [name, setName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [pitchNotes, setPitchNotes] = useState("");
  const [steps, setSteps] = useState<StepInput[]>(DEFAULT_STEPS);

  const aiMutation = useMutation({
    mutationFn: () =>
      outreachService.aiDraft(jobTitle.trim(), pitchNotes.trim()),
    onSuccess: (draft) => {
      if (!name.trim()) setName(draft.suggestedName);
      if (draft.steps.length > 0) setSteps(draft.steps);
      toast.success(
        draft.source === "AI"
          ? "AI drafted your 3-step sequence!"
          : "Loaded starter 3-step sequence",
      );
    },
    onError: () => toast.error("Enter a Target Job Title first."),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      outreachService.createSequence({
        name: name.trim(),
        jobTitle: jobTitle.trim(),
        steps,
      }),
    onSuccess: () => {
      toast.success("Outreach sequence created!");
      onCreated();
      onClose();
    },
    onError: () => toast.error("Could not create sequence. Check all fields."),
  });

  const updateStep = (idx: number, patch: Partial<StepInput>) => {
    setSteps((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Create Outreach Sequence
            </h3>
            <p className="text-xs text-slate-500">
              Use {"{{candidateName}}"}, {"{{companyName}}"}, and{" "}
              {"{{jobTitle}}"} merge tags.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Target Role / Job Title
              </label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Senior Java Backend Engineer"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Sequence Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Q4 Backend Sourcing Drip"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-100">
            <input
              type="text"
              value={pitchNotes}
              onChange={(e) => setPitchNotes(e.target.value)}
              placeholder="Optional AI pitch notes (e.g. Remote-first, ₹25-35L CTC, Spring Boot + Kafka)..."
              className="flex-1 px-3 py-2 rounded-lg bg-white border border-indigo-200 text-xs focus:outline-none"
            />
            <button
              type="button"
              disabled={!jobTitle.trim() || aiMutation.isPending}
              onClick={() => aiMutation.mutate()}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer shrink-0"
            >
              {aiMutation.isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              Draft 3 Steps with AI
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">
                Email Steps ({steps.length})
              </span>
              {steps.length < 6 && (
                <button
                  type="button"
                  onClick={() =>
                    setSteps((prev) => [
                      ...prev,
                      {
                        delayDays: 3,
                        subjectTemplate: "Follow-up: {{jobTitle}}",
                        bodyTemplate:
                          "Hi {{candidateName}},\n\nChecking in briefly...",
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Step
                </button>
              )}
            </div>

            {steps.map((step, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white text-[11px] font-bold">
                      Step {idx + 1}
                    </span>
                    <label className="text-xs text-slate-600 flex items-center gap-1.5">
                      Wait
                      <input
                        type="number"
                        min={0}
                        max={30}
                        value={step.delayDays}
                        onChange={(e) =>
                          updateStep(idx, {
                            delayDays: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-14 px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs font-bold text-center"
                      />
                      days
                    </label>
                  </div>
                  {steps.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setSteps((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={step.subjectTemplate}
                  onChange={(e) =>
                    updateStep(idx, { subjectTemplate: e.target.value })
                  }
                  placeholder="Email subject..."
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                />
                <textarea
                  rows={3}
                  value={step.bodyTemplate}
                  onChange={(e) =>
                    updateStep(idx, { bodyTemplate: e.target.value })
                  }
                  placeholder="Email body..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs leading-relaxed resize-y"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-slate-100 bg-slate-50/50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-white cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={
              createMutation.isPending || !name.trim() || !jobTitle.trim()
            }
            onClick={() => createMutation.mutate()}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
          >
            {createMutation.isPending && (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            )}
            Create Sequence
          </button>
        </div>
      </div>
    </div>
  );
};
