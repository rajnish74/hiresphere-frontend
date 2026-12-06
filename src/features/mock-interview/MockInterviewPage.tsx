import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { jobService } from "@/services/jobService";
import { mockInterviewService } from "@/services/mockInterviewService";
import { getErrorMessage } from "@/lib/errors";
import { useInterviewMedia } from "./hooks/useInterviewMedia";
import { MockInterviewSetupCard } from "./components/MockInterviewSetupCard";
import { MockInterviewRoom } from "./components/MockInterviewRoom";
import { MockInterviewScorecard } from "./components/MockInterviewScorecard";
import type { TargetJobRef } from "@/features/resume-builder/types";
import type {
  MockInterviewSessionDTO,
  StartMockInterviewPayload,
} from "@/types/mockInterview";

export const MockInterviewPage: React.FC = () => {
  const [jobs, setJobs] = useState<TargetJobRef[]>([]);
  const [history, setHistory] = useState<MockInterviewSessionDTO[]>([]);
  const [activeSession, setActiveSession] =
    useState<MockInterviewSessionDTO | null>(null);
  const [view, setView] = useState<"setup" | "room" | "scorecard">("setup");
  const [isLoading, setIsLoading] = useState(true);
  const [isStarting, setIsStarting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const media = useInterviewMedia();

  const refreshHistory = async () => {
    const list = await mockInterviewService.listMine().catch(() => []);
    setHistory(list);
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      jobService.searchJobs({ size: 25 }).catch(() => null),
      mockInterviewService.listMine().catch(() => []),
    ])
      .then(([jobsRes, sessions]) => {
        if (!active) return;
        setJobs(
          (jobsRes?.data?.content ?? []).map((j) => ({
            id: j.id,
            title: j.title,
            companyName: j.companyName,
            skills: j.skills ?? [],
          })),
        );
        setHistory(sessions);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleStart = async (payload: StartMockInterviewPayload) => {
    setIsStarting(true);
    try {
      const session = await mockInterviewService.start(payload);
      setActiveSession(session);
      setView("room");
      void refreshHistory();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not start mock interview."));
    } finally {
      setIsStarting(false);
    }
  };

  const handleSubmitAnswer = async (turnNumber: number, answer: string) => {
    if (!activeSession) return;
    setIsSubmitting(true);
    try {
      const updated = await mockInterviewService.submitAnswer(
        activeSession.id,
        turnNumber,
        answer,
      );
      setActiveSession(updated);
      void refreshHistory();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not evaluate answer."));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24 text-xs text-slate-400 gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-primary-600" />
        Loading AI Mock Interview Room...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl pb-14">
      {view === "setup" && (
        <MockInterviewSetupCard
          jobs={jobs}
          history={history}
          isStarting={isStarting}
          onStart={handleStart}
          onOpenSession={(s) => {
            setActiveSession(s);
            setView(s.status === "COMPLETED" ? "scorecard" : "room");
          }}
        />
      )}

      {view === "room" && activeSession && (
        <MockInterviewRoom
          session={activeSession}
          isSubmitting={isSubmitting}
          onSubmitAnswer={handleSubmitAnswer}
          onFinishToScorecard={() => {
            media.stopCamera();
            setView("scorecard");
          }}
          media={media}
        />
      )}

      {view === "scorecard" && activeSession && (
        <MockInterviewScorecard
          session={activeSession}
          recordedClips={media.recordedClips}
          onNewSession={() => {
            setActiveSession(null);
            setView("setup");
          }}
        />
      )}
    </div>
  );
};
