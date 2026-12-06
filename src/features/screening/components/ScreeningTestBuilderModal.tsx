import React, { useEffect, useState } from "react";
import {
  X,
  Sparkles,
  Plus,
  Trash2,
  Loader2,
  ClipboardCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { screeningService } from "@/services/screeningService";
import { getErrorMessage } from "@/lib/errors";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  jobId: number;
  jobTitle: string;
}

interface DraftQ {
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: string;
}

export const ScreeningTestBuilderModal: React.FC<Props> = ({
  isOpen,
  onClose,
  jobId,
  jobTitle,
}) => {
  const [title, setTitle] = useState(`${jobTitle} — Round 1 OA`);
  const [passCutoffPct, setPassCutoffPct] = useState(70);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(10);
  const [autoShortlist, setAutoShortlist] = useState(true);
  const [questions, setQuestions] = useState<DraftQ[]>([]);
  const [loading, setLoading] = useState(false);
  const [drafting, setDrafting] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    screeningService
      .getJobTest(jobId)
      .then((existing) => {
        if (existing) {
          setTitle(existing.title);
          setPassCutoffPct(existing.passCutoffPct);
          setTimeLimitMinutes(existing.timeLimitMinutes);
          setAutoShortlist(existing.autoShortlist);
          setQuestions(
            existing.questions.map((q) => ({
              questionText: q.questionText,
              optionA: q.optionA,
              optionB: q.optionB,
              optionC: q.optionC,
              optionD: q.optionD,
              correctOption: q.correctOption || "A",
            })),
          );
        } else {
          setTitle(`${jobTitle} — Round 1 OA`);
          setQuestions([]);
        }
      })
      .finally(() => setLoading(false));
  }, [isOpen, jobId, jobTitle]);

  if (!isOpen) return null;

  const handleAiDraft = async () => {
    setDrafting(true);
    try {
      const drafted = await screeningService.aiDraftQuestions(jobId);
      setQuestions((prev) => [
        ...prev,
        ...drafted.map((q) => ({
          questionText: q.questionText,
          optionA: q.optionA,
          optionB: q.optionB,
          optionC: q.optionC,
          optionD: q.optionD,
          correctOption: q.correctOption || "A",
        })),
      ]);
      toast.success(`Added ${drafted.length} AI-drafted questions`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not draft questions."));
    } finally {
      setDrafting(false);
    }
  };

  const addBlank = () => {
    setQuestions((prev) => [
      ...prev,
      {
        questionText: "",
        optionA: "",
        optionB: "",
        optionC: "",
        optionD: "",
        correctOption: "A",
      },
    ]);
  };

  const updateQ = (idx: number, patch: Partial<DraftQ>) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === idx ? { ...q, ...patch } : q)),
    );
  };

  const handleSave = async () => {
    if (!title.trim() || questions.length === 0) {
      toast.warning("Add a test title and at least 1 question.");
      return;
    }
    setSaving(true);
    try {
      await screeningService.saveJobTest(jobId, {
        title: title.trim(),
        passCutoffPct,
        timeLimitMinutes,
        autoShortlist,
        questions,
      });
      toast.success("Round 1 Screening Test saved!");
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not save screening test."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
      />
      <div className="relative z-10 w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-primary-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Round 1 Screening Test Builder
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {loading ? (
            <div className="py-12 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-3 space-y-1">
                  <label className="font-semibold text-slate-700">
                    Test Title
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full h-9 rounded-xl border border-slate-200 px-3"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Pass Cutoff (%)
                  </label>
                  <input
                    type="number"
                    min={30}
                    max={100}
                    value={passCutoffPct}
                    onChange={(e) => setPassCutoffPct(Number(e.target.value))}
                    className="w-full h-9 rounded-xl border border-slate-200 px-3"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">
                    Time Limit (mins)
                  </label>
                  <input
                    type="number"
                    min={3}
                    max={120}
                    value={timeLimitMinutes}
                    onChange={(e) =>
                      setTimeLimitMinutes(Number(e.target.value))
                    }
                    className="w-full h-9 rounded-xl border border-slate-200 px-3"
                  />
                </div>
                <label className="flex items-center gap-2 pt-5 cursor-pointer font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={autoShortlist}
                    onChange={(e) => setAutoShortlist(e.target.checked)}
                    className="rounded border-slate-300 text-primary-600"
                  />
                  Auto-Shortlist on Pass
                </label>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="font-bold text-slate-800">
                  Questions ({questions.length})
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleAiDraft}
                    disabled={drafting}
                    className="h-8 rounded-lg px-3 text-xs cursor-pointer"
                  >
                    {drafting ? (
                      <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 mr-1 text-primary-600" />
                    )}
                    AI Draft +5 Qs
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={addBlank}
                    className="h-8 rounded-lg px-3 text-xs cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" /> Add Manual
                  </Button>
                </div>
              </div>

              {questions.map((q, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-600">Q{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuestions((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    value={q.questionText}
                    onChange={(e) =>
                      updateQ(idx, { questionText: e.target.value })
                    }
                    placeholder="Question text..."
                    className="w-full h-9 rounded-lg border border-slate-200 bg-white px-3"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    {(["A", "B", "C", "D"] as const).map((letter) => {
                      const field = `option${letter}` as keyof DraftQ;
                      return (
                        <input
                          key={letter}
                          value={q[field]}
                          onChange={(e) =>
                            updateQ(idx, { [field]: e.target.value })
                          }
                          placeholder={`Option ${letter}`}
                          className="h-8 rounded-lg border border-slate-200 bg-white px-2.5"
                        />
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-slate-500">
                      Correct Answer:
                    </span>
                    {(["A", "B", "C", "D"] as const).map((letter) => (
                      <button
                        key={letter}
                        type="button"
                        onClick={() => updateQ(idx, { correctOption: letter })}
                        className={`w-7 h-7 rounded-lg font-bold text-xs cursor-pointer ${
                          q.correctOption === letter
                            ? "bg-emerald-600 text-white"
                            : "bg-white border border-slate-200 text-slate-600"
                        }`}
                      >
                        {letter}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={onClose}
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={saving}
            className="cursor-pointer"
          >
            {saving ? "Saving..." : "Save Round 1 Test"}
          </Button>
        </div>
      </div>
    </div>
  );
};
