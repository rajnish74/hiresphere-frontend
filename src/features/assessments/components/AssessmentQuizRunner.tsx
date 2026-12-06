import React, { useEffect, useState } from "react";
import { Clock, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { AssessmentDTO } from "@/types/assessment";

interface Props {
  assessment: AssessmentDTO;
  isSubmitting: boolean;
  onSubmit: (answers: Record<number, string>) => void;
}

export const AssessmentQuizRunner: React.FC<Props> = ({
  assessment,
  isSubmitting,
  onSubmit,
}) => {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(assessment.timeLimitSeconds);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          onSubmit(answers);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="space-y-5">
      {/* Sticky Timer Bar */}
      <div className="sticky top-16 z-20 rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-xs px-5 py-3.5 flex items-center justify-between gap-4 shadow-sm">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            {assessment.skillTopic} ({assessment.difficulty})
          </h2>
          <p className="text-[11px] text-slate-500">
            {answeredCount}/{assessment.totalQuestions} answered · Pass mark:
            70%
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold font-mono ${
              secondsLeft <= 45
                ? "bg-rose-50 text-rose-700 border border-rose-200 animate-pulse"
                : "bg-slate-100 text-slate-800"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            {mins}:{secs}
          </span>

          <Button
            size="sm"
            onClick={() => onSubmit(answers)}
            disabled={isSubmitting}
            className="h-9 rounded-xl px-4 text-xs font-bold cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                Grading...
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5 mr-1.5" />
                Submit Test
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-4">
        {assessment.questions.map((q) => {
          const opts: Array<{ key: "A" | "B" | "C" | "D"; text: string }> = [
            { key: "A", text: q.optionA },
            { key: "B", text: q.optionB },
            { key: "C", text: q.optionC },
            { key: "D", text: q.optionD },
          ];
          return (
            <div
              key={q.index}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-3 shadow-2xs"
            >
              <p className="text-xs font-bold text-slate-900 leading-relaxed">
                <span className="text-primary-600 mr-1.5">Q{q.index}.</span>
                {q.questionText}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {opts.map((opt) => {
                  const active = answers[q.index] === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q.index]: opt.key }))
                      }
                      className={`text-left rounded-xl border px-3.5 py-2.5 text-xs transition-all cursor-pointer flex items-start gap-2 ${
                        active
                          ? "border-primary-600 bg-primary-50/70 font-semibold text-primary-950 ring-1 ring-primary-600"
                          : "border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-100/70"
                      }`}
                    >
                      <span className="font-bold text-primary-600 shrink-0">
                        {opt.key}.
                      </span>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
