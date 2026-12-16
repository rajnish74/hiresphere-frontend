import React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Brain, Loader2, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { behavioralService } from "@/services/behavioralService";
import { getErrorMessage } from "@/lib/errors";
import { CompetencyBars } from "./CompetencyBars";

interface Props {
  applicationId: number;
}

export const RecruiterBehavioralCard: React.FC<Props> = ({ applicationId }) => {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["recruiter", "behavioral", applicationId],
    queryFn: () => behavioralService.getForRecruiter(applicationId),
  });

  const assignMutation = useMutation({
    mutationFn: () => behavioralService.assign(applicationId),
    onSuccess: (saved) => {
      queryClient.setQueryData(
        ["recruiter", "behavioral", applicationId],
        saved,
      );
      toast.success("Behavioral Work-Style Assessment sent to candidate!");
    },
    onError: (err) =>
      toast.error(
        getErrorMessage(err, "Could not assign behavioral assessment."),
      ),
  });

  if (isLoading) return null;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
          <Brain className="h-4 w-4 text-violet-600" />
          Behavioral Work-Style Assessment
        </span>

        {!data ? (
          <Button
            size="sm"
            onClick={() => assignMutation.mutate()}
            disabled={assignMutation.isPending}
            className="h-7 rounded-lg px-2.5 text-[11px] font-semibold cursor-pointer"
          >
            {assignMutation.isPending ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <>
                <Send className="mr-1 h-3 w-3" /> Send Assessment
              </>
            )}
          </Button>
        ) : (
          <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-violet-700">
            {data.status}
          </span>
        )}
      </div>

      {!data && (
        <p className="text-[11px] text-slate-500">
          Send 5 curated workplace scenarios (~2 min) to evaluate ownership,
          collaboration, adaptability, communication, and execution.
        </p>
      )}

      {data && data.status === "ASSIGNED" && (
        <p className="text-[11px] font-medium text-amber-700">
          Assigned · Waiting for candidate to complete the 5 scenarios.
        </p>
      )}

      {data && data.status === "COMPLETED" && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-slate-900">
                {data.archetype ?? "Work-Style Profile"}
              </p>
              {data.summary && (
                <p className="mt-0.5 text-[11px] text-slate-600">
                  {data.summary}
                </p>
              )}
            </div>
            <span className="rounded-xl bg-violet-50 px-2.5 py-1 text-xs font-black text-violet-800 border border-violet-200">
              {data.overallFitScore}/100
            </span>
          </div>

          <CompetencyBars data={data} />

          {data.probeQuestions.length > 0 && (
            <div className="rounded-lg border border-violet-100 bg-violet-50/50 p-2.5 space-y-1">
              <p className="flex items-center gap-1 text-[11px] font-bold text-violet-900">
                <Sparkles className="h-3 w-3" />
                Suggested Interview Probes
              </p>
              <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-700">
                {data.probeQuestions.map((q, idx) => (
                  <li key={idx}>{q}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
