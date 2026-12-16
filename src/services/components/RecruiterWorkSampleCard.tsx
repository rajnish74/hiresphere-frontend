import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Code2,
  ExternalLink,
  Loader2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { workSampleService } from "@/services/workSampleService";
import { getErrorMessage } from "@/lib/errors";
import { RubricScoreGrid, type RubricScores } from "./RubricScoreGrid";

interface Props {
  applicationId: number;
}

const DUE_OPTIONS = [2, 3, 5, 7];

export const RecruiterWorkSampleCard: React.FC<Props> = ({ applicationId }) => {
  const queryClient = useQueryClient();
  const [showAssign, setShowAssign] = useState(false);
  const [title, setTitle] = useState("");
  const [brief, setBrief] = useState("");
  const [techStack, setTechStack] = useState("");
  const [starterRepoUrl, setStarterRepoUrl] = useState("");
  const [dueInDays, setDueInDays] = useState(3);

  const [scores, setScores] = useState<RubricScores>({
    codeQualityScore: 4,
    architectureScore: 4,
    correctnessScore: 4,
    documentationScore: 4,
  });
  const [feedback, setFeedback] = useState("");

  const { data: ws, isLoading } = useQuery({
    queryKey: ["recruiter", "work-sample", applicationId],
    queryFn: () => workSampleService.getForRecruiter(applicationId),
  });

  const draftMutation = useMutation({
    mutationFn: () => workSampleService.draftWithAi(applicationId),
    onSuccess: (draft) => {
      setTitle(draft.title);
      setBrief(draft.brief);
      setTechStack(draft.techStack ?? "");
      toast.success("AI drafted a practical work-sample brief!");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not draft brief.")),
  });

  const assignMutation = useMutation({
    mutationFn: () =>
      workSampleService.assign(applicationId, {
        title,
        brief,
        techStack: techStack || undefined,
        starterRepoUrl: starterRepoUrl || undefined,
        dueInDays,
      }),
    onSuccess: (saved) => {
      queryClient.setQueryData(
        ["recruiter", "work-sample", applicationId],
        saved,
      );
      setShowAssign(false);
      toast.success("Work-sample project assigned to candidate!");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not assign project.")),
  });

  const evaluateMutation = useMutation({
    mutationFn: () =>
      workSampleService.evaluate(applicationId, {
        ...scores,
        reviewerFeedback: feedback,
      }),
    onSuccess: (saved) => {
      queryClient.setQueryData(
        ["recruiter", "work-sample", applicationId],
        saved,
      );
      toast.success(`Work-sample graded: ${saved.overallScorePct}%!`);
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not save rubric grade.")),
  });

  if (isLoading) return null;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
          <Code2 className="h-4 w-4 text-indigo-600" />
          Work-Sample Mini Project
        </span>
        {!ws && (
          <Button
            size="sm"
            variant={showAssign ? "outline" : "primary"}
            onClick={() => setShowAssign((v) => !v)}
            className="h-7 rounded-lg px-2.5 text-[11px] font-semibold cursor-pointer"
          >
            {showAssign ? "Close" : "Assign Project"}
          </Button>
        )}
        {ws && (
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
            {ws.status}
          </span>
        )}
      </div>

      {!ws && !showAssign && (
        <p className="text-[11px] text-slate-500">
          Assign a realistic 2–4 hour take-home mini project and grade the
          candidate&apos;s GitHub repo on a 4-axis rubric.
        </p>
      )}

      {!ws && showAssign && (
        <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => draftMutation.mutate()}
              disabled={draftMutation.isPending}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              {draftMutation.isPending ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Sparkles className="h-3 w-3" />
              )}
              Draft Brief with AI
            </button>
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project title (e.g. Rate-Limited URL Shortener API)"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
          />
          <textarea
            rows={4}
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            placeholder="Requirements, edge cases, and deliverables (min 20 chars)..."
            className="w-full rounded-xl border border-slate-200 p-3 text-xs outline-none focus:border-indigo-500"
          />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={techStack}
              onChange={(e) => setTechStack(e.target.value)}
              placeholder="Tech stack (e.g. Java 21, Spring Boot)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
            />
            <input
              type="url"
              value={starterRepoUrl}
              onChange={(e) => setStarterRepoUrl(e.target.value)}
              placeholder="Optional starter repo URL (https://...)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-600">
                Deadline:
              </span>
              {DUE_OPTIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDueInDays(d)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                    dueInDays === d
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>

            <Button
              size="sm"
              disabled={
                assignMutation.isPending ||
                title.trim().length < 3 ||
                brief.trim().length < 20
              }
              onClick={() => assignMutation.mutate()}
              className="h-8 rounded-lg px-3.5 text-xs font-bold cursor-pointer"
            >
              {assignMutation.isPending ? "Assigning..." : "Send Assignment"}
            </Button>
          </div>
        </div>
      )}

      {ws && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5">
          <div>
            <h5 className="text-xs font-bold text-slate-900">{ws.title}</h5>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Due {new Date(ws.dueAt).toLocaleDateString()}
              {ws.techStack ? ` · ${ws.techStack}` : ""}
            </p>
          </div>

          {ws.status === "ASSIGNED" && (
            <p className="text-[11px] font-medium text-amber-700">
              Waiting for candidate to submit their GitHub repository.
            </p>
          )}

          {(ws.status === "SUBMITTED" || ws.status === "EVALUATED") && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap gap-2">
                {ws.repoUrl && (
                  <a
                    href={ws.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-800"
                  >
                    GitHub Repository <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {ws.liveDemoUrl && (
                  <a
                    href={ws.liveDemoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Live Demo <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              {ws.submissionNotes && (
                <p className="rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-700 whitespace-pre-line">
                  {ws.submissionNotes}
                </p>
              )}

              {ws.status === "EVALUATED" ? (
                <div className="space-y-2 border-t border-slate-100 pt-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Rubric Score: {ws.overallScorePct}%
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
                    <p className="text-[11px] text-slate-600">
                      {ws.reviewerFeedback}
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5 border-t border-slate-100 pt-2.5">
                  <p className="text-[11px] font-bold text-slate-800">
                    Grade Submission (4-Axis Rubric)
                  </p>
                  <RubricScoreGrid
                    scores={scores}
                    editable
                    onChange={setScores}
                  />
                  <textarea
                    rows={2}
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Structured feedback for candidate (min 5 chars)..."
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-indigo-500"
                  />
                  <Button
                    size="sm"
                    disabled={
                      evaluateMutation.isPending || feedback.trim().length < 5
                    }
                    onClick={() => evaluateMutation.mutate()}
                    className="h-8 rounded-lg px-3.5 text-xs font-bold cursor-pointer"
                  >
                    {evaluateMutation.isPending
                      ? "Saving..."
                      : "Save Rubric Grade"}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
