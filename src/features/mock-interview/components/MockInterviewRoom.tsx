import React, { useEffect, useState } from "react";
import {
  Camera,
  CameraOff,
  CheckCircle2,
  Circle,
  Loader2,
  Mic,
  MicOff,
  Send,
  Square,
  Trophy,
  Volume2,
} from "lucide-react";
import type { InterviewMediaController } from "../hooks/useInterviewMedia";
import { QuestionVideoReplay } from "./QuestionVideoReplay";

export interface MockTurn {
  turnNumber: number;
  topic: string;
  question: string;
  candidateAnswer?: string | null;
  score?: number | null;
  feedback?: string | null;
  idealAnswerHint?: string | null;
  answeredAt?: string | null;
}

export interface MockSession {
  id: number;
  roleTitle: string;
  difficulty: string;
  status: string;
  overallScore?: number | null;
  technicalScore?: number | null;
  clarityScore?: number | null;
  communicationScore?: number | null;
  finalSummary?: string | null;
  turns: MockTurn[];
}

interface MockInterviewRoomProps {
  session: MockSession;
  isSubmitting: boolean;
  onSubmitAnswer: (turnNumber: number, answer: string) => Promise<void> | void;
  onFinishToScorecard: () => void;
  media: InterviewMediaController;
}

export const MockInterviewRoom: React.FC<MockInterviewRoomProps> = ({
  session,
  isSubmitting,
  onSubmitAnswer,
  onFinishToScorecard,
  media,
}) => {
  const firstUnanswered =
    session.turns.find((t) => !t.answeredAt)?.turnNumber ??
    session.turns[0]?.turnNumber ??
    1;
  const [activeTurnNum, setActiveTurnNum] = useState<number>(firstUnanswered);
  const [answer, setAnswer] = useState("");

  const activeTurn =
    session.turns.find((t) => t.turnNumber === activeTurnNum) ??
    session.turns[0];
  const answeredCount = session.turns.filter((t) =>
    Boolean(t.answeredAt),
  ).length;
  const allAnswered =
    answeredCount === session.turns.length && session.turns.length > 0;

  useEffect(() => {
    if (activeTurn) {
      setAnswer(activeTurn.candidateAnswer ?? "");
    }
  }, [activeTurn?.turnNumber, activeTurn?.candidateAnswer]);

  if (!activeTurn) return null;

  const isAnswered = Boolean(activeTurn.answeredAt);
  const currentClip = media.recordedClips[activeTurn.turnNumber];

  const handleSubmit = async () => {
    if (!answer.trim() || isSubmitting) return;
    if (media.isRecording) media.stopQuestionRecording();
    if (media.isListening) media.stopListening();
    await onSubmitAnswer(activeTurn.turnNumber, answer.trim());

    const nextUnanswered = session.turns.find(
      (t) => t.turnNumber !== activeTurn.turnNumber && !t.answeredAt,
    );
    if (nextUnanswered) {
      setActiveTurnNum(nextUnanswered.turnNumber);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Webcam + Question-Wise Video Recorder + Q1-Q5 Nav */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              {session.roleTitle}
            </h2>
            <p className="text-xs text-slate-500">
              {session.difficulty} · {answeredCount}/{session.turns.length}{" "}
              answered
            </p>
          </div>
          {media.isRecording && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-600">
              <span className="h-2 w-2 animate-pulse rounded-full bg-red-600" />
              REC Q{activeTurn.turnNumber}
            </span>
          )}
        </div>

        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900">
          <video
            ref={media.videoRef}
            autoPlay
            playsInline
            muted
            className={`h-full w-full object-cover ${media.cameraOn ? "block" : "hidden"}`}
          />
          {!media.cameraOn && (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
              <CameraOff className="h-7 w-7" />
              <p className="text-xs font-medium">Camera is off</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() =>
              media.cameraOn ? media.stopCamera() : void media.startCamera()
            }
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            {media.cameraOn ? (
              <>
                <CameraOff className="h-3.5 w-3.5" /> Stop Camera
              </>
            ) : (
              <>
                <Camera className="h-3.5 w-3.5" /> Start Camera
              </>
            )}
          </button>

          <button
            type="button"
            disabled={isAnswered}
            onClick={() =>
              media.isRecording
                ? media.stopQuestionRecording()
                : void media.startQuestionRecording(
                    activeTurn.turnNumber,
                    (spoken) =>
                      setAnswer((prev) =>
                        prev ? `${prev} ${spoken}` : spoken,
                      ),
                  )
            }
            className={`inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors disabled:opacity-50 ${
              media.isRecording
                ? "border-red-500 bg-red-50 text-red-700 hover:bg-red-100"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {media.isRecording ? (
              <>
                <Square className="h-3.5 w-3.5 fill-red-600 text-red-600" />{" "}
                Stop Q{activeTurn.turnNumber}
              </>
            ) : (
              <>
                <Circle className="h-3.5 w-3.5 text-red-500" /> Record Q
                {activeTurn.turnNumber}
              </>
            )}
          </button>
        </div>

        {/* Question-Specific Replay Box */}
        {currentClip && (
          <QuestionVideoReplay
            turnNumber={activeTurn.turnNumber}
            clipUrl={currentClip}
            onClear={
              !isAnswered
                ? () => media.clearQuestionRecording(activeTurn.turnNumber)
                : undefined
            }
          />
        )}

        {/* Q1 - Q5 Switcher */}
        <div className="grid grid-cols-5 gap-2 pt-1">
          {session.turns.map((t) => {
            const active = t.turnNumber === activeTurn.turnNumber;
            const done = Boolean(t.answeredAt);
            const hasClip = Boolean(media.recordedClips[t.turnNumber]);
            return (
              <button
                key={t.turnNumber}
                type="button"
                onClick={() => setActiveTurnNum(t.turnNumber)}
                className={`relative flex h-9 cursor-pointer items-center justify-center gap-1 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? "bg-slate-900 text-white shadow-xs"
                    : done
                      ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                Q{t.turnNumber}
                {done && <CheckCircle2 className="h-3 w-3" />}
                {hasClip && !active && (
                  <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-primary-600" />
                )}
              </button>
            );
          })}
        </div>

        {allAnswered && (
          <button
            type="button"
            onClick={onFinishToScorecard}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
          >
            <Trophy className="h-4 w-4" /> View Final AI Scorecard &amp; Replays
          </button>
        )}
      </div>

      {/* Right: Active Question + Answer Box + Instant AI Feedback */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-7">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary-700">
            Question {activeTurn.turnNumber} of {session.turns.length} ·{" "}
            {activeTurn.topic}
          </span>
          <button
            type="button"
            onClick={() => media.speak(activeTurn.question)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <Volume2 className="h-3.5 w-3.5" /> Read aloud
          </button>
        </div>

        <h3 className="text-base font-extrabold leading-snug text-slate-900 sm:text-lg">
          {activeTurn.question}
        </h3>

        <textarea
          rows={6}
          value={answer}
          disabled={isAnswered || isSubmitting}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Click 'Record Q1' to record video + auto-transcribe, or use 'Speak Answer' / type your structured answer here..."
          className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 p-4 text-sm text-slate-800 outline-none focus:border-primary-500 focus:bg-white disabled:opacity-70"
        />

        {!isAnswered ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                media.isListening
                  ? media.stopListening()
                  : media.startListening((spoken) =>
                      setAnswer((prev) =>
                        prev ? `${prev} ${spoken}` : spoken,
                      ),
                    )
              }
              className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-4 text-xs font-bold transition-colors ${
                media.isListening
                  ? "border-red-300 bg-red-50 text-red-700"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {media.isListening ? (
                <>
                  <MicOff className="h-3.5 w-3.5" /> Stop Mic
                </>
              ) : (
                <>
                  <Mic className="h-3.5 w-3.5" /> Speak Answer
                </>
              )}
            </button>

            <button
              type="button"
              disabled={!answer.trim() || isSubmitting}
              onClick={() => void handleSubmit()}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-primary-600 px-5 text-xs font-bold text-white shadow-sm hover:bg-primary-700 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Evaluating...
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" /> Submit Answer
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-emerald-800">
                AI Evaluation
              </span>
              {activeTurn.score != null && (
                <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 font-bold text-white">
                  {activeTurn.score} / 10
                </span>
              )}
            </div>
            {activeTurn.feedback && (
              <p className="text-slate-700">{activeTurn.feedback}</p>
            )}
            {activeTurn.idealAnswerHint && (
              <p className="rounded-xl bg-white/80 p-2.5 text-slate-600">
                <strong className="text-slate-800">Ideal Answer Hint: </strong>
                {activeTurn.idealAnswerHint}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
