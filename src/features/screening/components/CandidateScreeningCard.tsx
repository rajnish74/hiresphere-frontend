import React, { useCallback, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ClipboardCheck,
  Clock,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { screeningService } from "@/services/screeningService";
import { proctoringService } from "@/services/proctoringService";
import { getErrorMessage } from "@/lib/errors";
import { useProctoringTelemetry } from "../hooks/useProctoringTelemetry";

interface Props {
  applicationId: number;
}

export const CandidateScreeningCard: React.FC<Props> = ({ applicationId }) => {
  const queryClient = useQueryClient();
  const { data: assignment } = useQuery({
    queryKey: ["candidate", "screening", applicationId],
    queryFn: () => screeningService.getForCandidate(applicationId),
  });

  const [taking, setTaking] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [tabSwitches, setTabSwitches] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(600);

  const handleTabSwitch = useCallback(() => {
    setTabSwitches((c) => c + 1);
  }, []);

  useProctoringTelemetry(assignment?.assignmentId, taking, handleTabSwitch);

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (assignment) {
        const fingerprint = assignment.questions
          .map((q) => {
            const idx = q.index ?? 0;
            const choice = answers[idx] ?? "NONE";
            return `q${idx}:${choice}:${q.questionText.slice(0, 24)}`;
          })
          .join(" | ");
        await proctoringService
          .recordEvent(assignment.assignmentId, {
            eventType: "SUBMISSION_SNAPSHOT",
            detail: "Final assessment submission fingerprint",
            submissionFingerprint: fingerprint,
          })
          .catch(() => {});
      }
      return screeningService.submitCandidateTest(
        assignment!.assignmentId,
        answers,
        tabSwitches,
      );
    },
    onSuccess: (res) => {
      setTaking(false);
      queryClient.invalidateQueries({
        queryKey: ["candidate", "screening", applicationId],
      });
      toast.success(
        res.passed
          ? `Round 1 OA Passed (${res.scorePct}%)!`
          : `Round 1 OA Submitted (${res.scorePct}%).`,
      );
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Could not submit screening test."));
    },
  });

  useEffect(() => {
    if (!taking || !assignment) return;
    setSecondsLeft(assignment.timeLimitMinutes * 60);

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          submitMutation.mutate();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taking]);

  if (!assignment) return null;

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <>
      <section className="rounded-2xl border border-primary-200/80 bg-primary-50/40 p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
            <ClipboardCheck className="w-4 h-4 text-primary-600" />
            {assignment.testTitle}
          </span>
          <span className="text-[10px] font-bold uppercase text-primary-700">
            {assignment.status}
          </span>
        </div>

        {assignment.status === "ASSIGNED" ? (
          <>
            <p className="text-xs text-slate-600">
              {assignment.totalQuestions} questions ·{" "}
              {assignment.timeLimitMinutes} min timed · Pass cutoff{" "}
              {assignment.passCutoffPct}%. Anti-cheat telemetry is active.
            </p>
            <Button
              size="sm"
              onClick={() => {
                setAnswers({});
                setTabSwitches(0);
                setTaking(true);
              }}
              className="w-full h-9 rounded-xl text-xs font-bold cursor-pointer"
            >
              Start Proctored Round 1 Test
            </Button>
          </>
        ) : (
          <div className="flex items-center gap-2 text-xs font-bold">
            {assignment.passed ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-500" />
            )}
            <span
              className={
                assignment.passed ? "text-emerald-800" : "text-rose-700"
              }
            >
              {assignment.passed ? "Passed" : "Completed"} ·{" "}
              {assignment.scorePct}% ({assignment.correctCount}/
              {assignment.totalQuestions})
            </span>
          </div>
        )}
      </section>

      {taking && (
        <div className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-white shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {assignment.testTitle}
                </h3>
                <p className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                  Proctoring active (tab, copy/paste &amp; DevTools telemetry) ·
                  Tab switches: {tabSwitches}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-3 py-1.5 text-xs font-mono font-bold">
                <Clock className="w-3.5 h-3.5" />
                {mins}:{secs}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {assignment.questions.map((q) => {
                const idx = q.index ?? 0;
                const opts = [
                  { k: "A", v: q.optionA },
                  { k: "B", v: q.optionB },
                  { k: "C", v: q.optionC },
                  { k: "D", v: q.optionD },
                ];
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 p-4 space-y-2.5"
                  >
                    <p className="text-xs font-bold text-slate-900">
                      Q{idx}. {q.questionText}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {opts.map((o) => (
                        <button
                          key={o.k}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [idx]: o.k }))
                          }
                          className={`text-left rounded-xl border px-3 py-2 text-xs cursor-pointer ${
                            answers[idx] === o.k
                              ? "border-primary-600 bg-primary-50 font-semibold text-primary-900"
                              : "border-slate-200 hover:bg-slate-50 text-slate-700"
                          }`}
                        >
                          <strong className="text-primary-600 mr-1.5">
                            {o.k}.
                          </strong>
                          {o.v}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50 flex justify-end">
              <Button
                size="sm"
                onClick={() => submitMutation.mutate()}
                disabled={submitMutation.isPending}
                className="h-9 px-5 rounded-xl text-xs font-bold cursor-pointer"
              >
                {submitMutation.isPending ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Screening Test"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
