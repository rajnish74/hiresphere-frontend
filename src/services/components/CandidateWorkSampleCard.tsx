import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Code2, ExternalLink, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { workSampleService } from "@/services/workSampleService";
import { getErrorMessage } from "@/lib/errors";
import { RubricScoreGrid } from "./RubricScoreGrid";

interface Props {
  applicationId: number;
}

export const CandidateWorkSampleCard: React.FC<Props> = ({ applicationId }) => {
  const queryClient = useQueryClient();
  const [repoUrl, setRepoUrl] = useState("");
  const [liveDemoUrl, setLiveDemoUrl] = useState("");
  const [notes, setNotes] = useState("");

  const { data: ws } = useQuery({
    queryKey: ["candidate", "work-sample", applicationId],
    queryFn: () => workSampleService.getForCandidate(applicationId),
  });

  const submitMutation = useMutation({
    mutationFn: () =>
      workSampleService.submit(applicationId, {
        repoUrl,
        liveDemoUrl: liveDemoUrl || undefined,
        submissionNotes: notes,
      }),
    onSuccess: (saved) => {
      queryClient.setQueryData(
        ["candidate", "work-sample", applicationId],
        saved,
      );
      toast.success("Work-sample project submitted!");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not submit project.")),
  });

  if (!ws) return null;

  return (
    <section className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
          <Code2 className="h-4 w-4 text-indigo-600" />
          Work-Sample Project: {ws.title}
        </span>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-700 border border-indigo-200">
          {ws.status}
        </span>
      </div>

      <p className="text-[11px] text-slate-500">
        Due {new Date(ws.dueAt).toLocaleDateString()}
        {ws.techStack ? ` · Stack: ${ws.techStack}` : ""}
      </p>

      <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-700 whitespace-pre-line">
        {ws.brief}
        {ws.starterRepoUrl && (
          <a
            href={ws.starterRepoUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline"
          >
            Starter Repo <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>

      {ws.status === "ASSIGNED" && (
        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
          <input
            type="url"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="GitHub Repository URL (https://github.com/...)"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
          />
          <input
            type="url"
            value={liveDemoUrl}
            onChange={(e) => setLiveDemoUrl(e.target.value)}
            placeholder="Optional Live Demo URL (https://...)"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
          />
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Setup steps, architecture decisions, and tradeoffs (min 10 chars)..."
            className="w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-indigo-500"
          />
          <Button
            size="sm"
            disabled={
              submitMutation.isPending ||
              !repoUrl.trim() ||
              notes.trim().length < 10
            }
            onClick={() => submitMutation.mutate()}
            className="h-8 rounded-lg px-4 text-xs font-bold cursor-pointer"
          >
            <Send className="mr-1.5 h-3.5 w-3.5" />
            {submitMutation.isPending ? "Submitting..." : "Submit Project"}
          </Button>
        </div>
      )}

      {ws.status === "SUBMITTED" && (
        <p className="text-xs font-semibold text-indigo-700">
          Submitted! Waiting for the hiring team to grade your repository.
        </p>
      )}

      {ws.status === "EVALUATED" && (
        <div className="space-y-2 rounded-xl border border-emerald-200 bg-white p-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Graded Rubric Score: {ws.overallScorePct}%
          </div>
          <RubricScoreGrid
            scores={{
              codeQualityScore: ws.codeQualityScore ?? 0,
              architectureScore: ws.architectureScore ?? 0,
              correctnessScore: ws.correctnessScore ?? 0,
              documentationScore: ws.documentationScore ?? 0,
            }}
          />
          {ws.reviewerFeedback && (
            <p className="text-xs text-slate-600">{ws.reviewerFeedback}</p>
          )}
        </div>
      )}
    </section>
  );
};
