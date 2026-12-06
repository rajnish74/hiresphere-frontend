import React, { useState } from "react";
import {
  Sparkles,
  Loader2,
  Lightbulb,
  Eye,
  EyeOff,
  Info,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCandidateInterviewPrep } from "@/features/ai/hooks/useInterviewAi";
import { formatDegradedReason } from "@/features/ai/utils/matchFormat";
import type { InterviewPrepResponse } from "@/types/interviewAi";

interface Props {
  applicationId: number;
  status: string;
}

const ELIGIBLE_STATUSES = new Set(["SHORTLISTED", "INTERVIEW"]);

export const CandidateInterviewPrepCard: React.FC<Props> = ({
  applicationId,
  status,
}) => {
  const mutation = useCandidateInterviewPrep();
  const [prep, setPrep] = useState<InterviewPrepResponse | null>(null);
  const [revealedHints, setRevealedHints] = useState<Record<number, boolean>>(
    {},
  );

  if (!ELIGIBLE_STATUSES.has(status)) {
    return null;
  }

  const handleGenerate = () => {
    mutation.mutate(applicationId, {
      onSuccess: (data) => {
        setPrep(data);
        setRevealedHints({});
      },
    });
  };

  const toggleHint = (idx: number) => {
    setRevealedHints((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  if (!prep) {
    return (
      <section className="rounded-2xl border border-primary-200/70 bg-primary-50/40 p-4 space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary-600 text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0 space-y-1">
            <h3 className="text-xs font-bold text-slate-900">
              AI Interview Prep Coach
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              You&apos;re in the running! Get priority revision topics and 5
              practice questions tailored to this role&apos;s skill stack.
            </p>
          </div>
        </div>
        <Button
          size="sm"
          onClick={handleGenerate}
          disabled={mutation.isPending}
          className="w-full cursor-pointer rounded-xl h-9 text-xs font-semibold"
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
              Preparing your study guide...
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              Generate Interview Prep
            </>
          )}
        </Button>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-primary-600" />
          <h3 className="text-xs font-bold text-slate-900">
            Your AI Interview Prep
          </h3>
        </div>
        <span className="rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-semibold text-primary-700">
          {prep.source === "AI" ? "Gemini AI" : "Standard Guide"}
        </span>
      </div>

      {prep.degradedReason && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-800">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
          <span>{formatDegradedReason(prep.degradedReason)}</span>
        </div>
      )}

      <p className="text-xs leading-relaxed text-slate-600">{prep.overview}</p>

      {/* Priority Topics */}
      {prep.focusTopics.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Priority Topics
          </p>
          <div className="flex flex-wrap gap-1.5">
            {prep.focusTopics.map((topic) => (
              <span
                key={topic}
                className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 5 Practice Questions with toggleable hints */}
      <div className="space-y-2.5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Practice Questions
        </p>
        {prep.practiceQuestions.map((pq, idx) => {
          const shown = !!revealedHints[idx];
          return (
            <div
              key={`${pq.topic}-${idx}`}
              className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-white border border-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                  {pq.topic}
                </span>
                <span className="text-[10px] font-semibold text-slate-400">
                  #{idx + 1}
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                {pq.question}
              </p>
              <button
                type="button"
                onClick={() => toggleHint(idx)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary-600 hover:text-primary-700 cursor-pointer"
              >
                {shown ? (
                  <>
                    <EyeOff className="w-3 h-3" /> Hide hint
                  </>
                ) : (
                  <>
                    <Eye className="w-3 h-3" /> Show prep hint
                  </>
                )}
              </button>
              {shown && (
                <p className="rounded-lg bg-white border border-slate-200/70 px-2.5 py-2 text-[11px] text-slate-600 leading-relaxed">
                  {pq.prepHint}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Study Tip */}
      <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/70 p-3">
        <Lightbulb className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <p className="text-xs text-emerald-900 leading-relaxed">
          <span className="font-bold">Pro tip: </span>
          {prep.studyTip}
        </p>
      </div>
    </section>
  );
};
