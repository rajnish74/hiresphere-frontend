import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Brain, CheckCircle2, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { behavioralService } from "@/services/behavioralService";
import { getErrorMessage } from "@/lib/errors";

interface Props {
  applicationId: number;
}

export const CandidateBehavioralCard: React.FC<Props> = ({ applicationId }) => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const { data } = useQuery({
    queryKey: ["candidate", "behavioral", applicationId],
    queryFn: () => behavioralService.getForCandidate(applicationId),
  });

  const submitMutation = useMutation({
    mutationFn: () => behavioralService.submit(applicationId, answers),
    onSuccess: (saved) => {
      queryClient.setQueryData(
        ["candidate", "behavioral", applicationId],
        saved,
      );
      setOpen(false);
      toast.success("Behavioral Work-Style Assessment submitted!");
    },
    onError: (err) =>
      toast.error(
        getErrorMessage(err, "Could not submit behavioral assessment."),
      ),
  });

  if (!data) return null;

  const answeredCount = Object.keys(answers).length;
  const totalScenarios = data.scenarios.length || 5;

  return (
    <>
      <section className="rounded-2xl border border-violet-200/80 bg-violet-50/40 p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
            <Brain className="h-4 w-4 text-violet-600" />
            Behavioral Work-Style Assessment
          </span>
          <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase text-violet-700 border border-violet-200">
            {data.status}
          </span>
        </div>

        {data.status === "ASSIGNED" ? (
          <>
            <p className="text-xs text-slate-600">
              5 realistic workplace scenarios (~2 min). There are no trick
              questions — pick the response closest to how you work.
            </p>
            <Button
              size="sm"
              onClick={() => {
                setAnswers({});
                setOpen(true);
              }}
              className="w-full h-9 rounded-xl text-xs font-bold cursor-pointer"
            >
              Start Behavioral Assessment
            </Button>
          </>
        ) : (
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>
              Completed · Profile: {data.archetype ?? "Work-Style Submitted"}
            </span>
          </div>
        )}
      </section>

      {open && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Behavioral Work-Style Assessment
                </h3>
                <p className="text-[11px] text-slate-500">
                  Answered {answeredCount} of {totalScenarios} scenarios
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {data.scenarios.map((sc) => (
                <div
                  key={sc.id}
                  className="space-y-2.5 rounded-xl border border-slate-200 p-4"
                >
                  <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-violet-700">
                    Scenario {sc.id} · {sc.theme}
                  </span>
                  <p className="text-xs font-bold text-slate-900">
                    {sc.prompt}
                  </p>
                  <div className="space-y-1.5">
                    {sc.options.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [sc.id]: opt.key }))
                        }
                        className={`w-full cursor-pointer rounded-xl border px-3 py-2 text-left text-xs transition ${
                          answers[sc.id] === opt.key
                            ? "border-violet-600 bg-violet-50 font-semibold text-violet-950"
                            : "border-slate-200 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <strong className="mr-1.5 text-violet-700">
                          {opt.key}.
                        </strong>
                        {opt.text}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end border-t border-slate-100 bg-slate-50 px-5 py-3.5">
              <Button
                size="sm"
                disabled={
                  submitMutation.isPending || answeredCount < totalScenarios
                }
                onClick={() => submitMutation.mutate()}
                className="h-9 rounded-xl px-5 text-xs font-bold cursor-pointer"
              >
                {submitMutation.isPending ? (
                  <>
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Assessment"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
