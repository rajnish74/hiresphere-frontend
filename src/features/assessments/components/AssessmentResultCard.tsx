import React from "react";
import { Award, CheckCircle2, XCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { AssessmentDTO } from "@/types/assessment";

interface Props {
  assessment: AssessmentDTO;
  onBackToTopics: () => void;
}

export const AssessmentResultCard: React.FC<Props> = ({
  assessment,
  onBackToTopics,
}) => {
  return (
    <div className="space-y-5">
      <div
        className={`rounded-2xl border p-6 flex flex-wrap items-center justify-between gap-4 ${
          assessment.passed
            ? "border-emerald-200 bg-emerald-50/50"
            : "border-amber-200 bg-amber-50/50"
        }`}
      >
        <div className="flex items-center gap-4">
          <div
            className={`w-14 h-14 rounded-2xl border flex flex-col items-center justify-center bg-white ${
              assessment.passed
                ? "border-emerald-200 text-emerald-700"
                : "border-amber-200 text-amber-700"
            }`}
          >
            <span className="text-lg font-extrabold leading-none">
              {assessment.scorePct ?? 0}%
            </span>
            <span className="text-[9px] font-bold uppercase">Score</span>
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              {assessment.passed && (
                <Award className="w-4 h-4 text-emerald-600" />
              )}
              {assessment.passed
                ? `Verified Badge Unlocked: ${assessment.skillTopic}!`
                : `${assessment.skillTopic} — Keep Practicing`}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              You scored {assessment.correctCount}/{assessment.totalQuestions}{" "}
              correct (Pass threshold: 70%).
            </p>
          </div>
        </div>

        <Button
          size="sm"
          onClick={onBackToTopics}
          className="h-9 rounded-xl px-4 text-xs font-bold cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
          Take Another Test
        </Button>
      </div>

      {/* Review Answers */}
      <div className="space-y-3">
        {assessment.questions.map((q) => {
          const isRight = q.selectedOption === q.correctOption;
          return (
            <div
              key={q.index}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-2 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-bold text-slate-900">
                  Q{q.index}. {q.questionText}
                </p>
                {isRight ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                )}
              </div>
              <p className="text-[11px] text-slate-600">
                Your answer:{" "}
                <strong
                  className={isRight ? "text-emerald-700" : "text-rose-600"}
                >
                  {q.selectedOption ?? "Not answered"}
                </strong>{" "}
                · Correct:{" "}
                <strong className="text-emerald-700">{q.correctOption}</strong>
              </p>
              {q.explanation && (
                <p className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                  {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
