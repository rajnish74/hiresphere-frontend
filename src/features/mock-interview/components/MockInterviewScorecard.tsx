import React from "react";
import { RotateCcw, Trophy } from "lucide-react";
import type { MockSession } from "./MockInterviewRoom";
import { QuestionVideoReplay } from "./QuestionVideoReplay";
import { MockDeliveryAnalyticsCard } from "./MockDeliveryAnalyticsCard";

interface MockInterviewScorecardProps {
  session: MockSession;
  recordedUrl?: string | null;
  recordedClips?: Record<number, string>;
  onNewSession: () => void;
}

export const MockInterviewScorecard: React.FC<MockInterviewScorecardProps> = ({
  session,
  recordedClips,
  onNewSession,
}) => (
  <div className="space-y-6">
    {/* Header Summary Card */}
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Mock Interview Scorecard — {session.roleTitle}
            </h2>
            <p className="text-xs text-slate-500">
              {session.difficulty} Difficulty · {session.turns.length} Questions
              Evaluated
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onNewSession}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-xs font-bold text-white hover:bg-primary-700"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Start New Practice
        </button>
      </div>

      {/* 4 Score Pills */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Overall Score", value: session.overallScore },
          { label: "Technical Depth", value: session.technicalScore },
          { label: "Clarity", value: session.clarityScore },
          { label: "Communication", value: session.communicationScore },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-center"
          >
            <p className="text-[11px] font-semibold text-slate-500">
              {metric.label}
            </p>
            <p className="mt-1 text-xl font-black text-slate-900">
              {metric.value != null ? `${metric.value}%` : "—"}
            </p>
          </div>
        ))}
      </div>

      {session.finalSummary && (
        <p className="mt-4 rounded-xl border border-primary-100 bg-primary-50/40 p-3.5 text-xs leading-relaxed text-slate-700">
          {session.finalSummary}
        </p>
      )}
    </div>

    <MockDeliveryAnalyticsCard sessionId={session.id} />

    {/* Question-by-Question Breakdown + Video Replay */}
    <div className="space-y-4">
      {session.turns.map((turn) => (
        <div
          key={turn.turnNumber}
          className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                Q{turn.turnNumber} · {turn.topic}
              </span>
              <h3 className="mt-1.5 text-sm font-bold text-slate-900">
                {turn.question}
              </h3>
            </div>
            {turn.score != null && (
              <span className="shrink-0 rounded-xl bg-primary-50 px-3 py-1 text-xs font-extrabold text-primary-700">
                {turn.score} / 10
              </span>
            )}
          </div>

          {turn.candidateAnswer && (
            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <strong className="text-slate-800">Your Answer: </strong>
              {turn.candidateAnswer}
            </div>
          )}

          {turn.feedback && (
            <p className="text-xs text-slate-700">{turn.feedback}</p>
          )}

          {turn.idealAnswerHint && (
            <p className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3 text-xs text-emerald-900">
              <strong>Ideal Hint: </strong>
              {turn.idealAnswerHint}
            </p>
          )}

          {recordedClips?.[turn.turnNumber] && (
            <QuestionVideoReplay
              turnNumber={turn.turnNumber}
              clipUrl={recordedClips[turn.turnNumber]}
            />
          )}
        </div>
      ))}
    </div>
  </div>
);
