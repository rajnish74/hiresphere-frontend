import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ClipboardCheck,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  scorecardService,
  type HireRecommendation,
  type SaveScorecardPayload,
  type ScorecardItem,
} from "@/services/scorecardService";
import { getErrorMessage } from "@/lib/errors";
import { ScorecardForm } from "./ScorecardForm";

const REC_BADGE: Record<HireRecommendation, { label: string; cls: string }> = {
  STRONG_HIRE: {
    label: "Strong Hire",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  HIRE: {
    label: "Hire",
    cls: "bg-primary-50 text-primary-700 border-primary-200",
  },
  LEAN_NO: {
    label: "Lean No",
    cls: "bg-amber-50 text-amber-700 border-amber-200",
  },
  NO_HIRE: {
    label: "No Hire",
    cls: "bg-red-50 text-red-700 border-red-200",
  },
};

interface RecruiterScorecardsPanelProps {
  applicationId: number;
}

export const RecruiterScorecardsPanel: React.FC<
  RecruiterScorecardsPanelProps
> = ({ applicationId }) => {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ScorecardItem | null>(null);

  const queryKey = ["recruiter", "scorecards", applicationId];

  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: () => scorecardService.getSummary(applicationId),
  });

  const saveMutation = useMutation({
    mutationFn: (payload: SaveScorecardPayload) =>
      editing
        ? scorecardService.update(editing.id, payload)
        : scorecardService.create(applicationId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
      toast.success(editing ? "Scorecard updated" : "Scorecard saved");
      setShowForm(false);
      setEditing(null);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to save scorecard"));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => scorecardService.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
      toast.info("Scorecard deleted");
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Failed to delete scorecard"));
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12 text-xs text-slate-400">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-primary-600" />
        Loading scorecards...
      </div>
    );
  }

  const scorecards = data?.scorecards ?? [];

  return (
    <div className="space-y-4">
      {/* Top Aggregate Signal Card */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-slate-200 text-amber-500 shadow-2xs">
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-extrabold text-slate-900">
                {data && data.totalRounds > 0
                  ? data.averageScore.toFixed(1)
                  : "—"}
              </span>
              <span className="text-xs font-semibold text-slate-400">
                / 5.0
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {data?.totalRounds
                ? `${data.totalRounds} round${data.totalRounds > 1 ? "s" : ""} evaluated`
                : "No interview scorecards yet"}
            </p>
          </div>
        </div>

        {!showForm && (
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-primary-700"
          >
            <Plus className="h-3.5 w-3.5" /> Add Scorecard
          </button>
        )}
      </div>

      {/* Verdict Breakdown Pills */}
      {data && data.totalRounds > 0 && (
        <div className="flex flex-wrap gap-2">
          {data.strongHireCount > 0 && (
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              {data.strongHireCount} Strong Hire
            </span>
          )}
          {data.hireCount > 0 && (
            <span className="rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 text-[11px] font-bold text-primary-700">
              {data.hireCount} Hire
            </span>
          )}
          {data.leanNoCount > 0 && (
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
              {data.leanNoCount} Lean No
            </span>
          )}
          {data.noHireCount > 0 && (
            <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
              {data.noHireCount} No Hire
            </span>
          )}
        </div>
      )}

      {/* Create / Edit Form */}
      {showForm && (
        <ScorecardForm
          initial={editing}
          isSaving={saveMutation.isPending}
          onCancel={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSubmit={(payload) => saveMutation.mutate(payload)}
        />
      )}

      {/* Submitted Round Cards */}
      {scorecards.length === 0 && !showForm ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
          <ClipboardCheck className="mx-auto mb-2 h-7 w-7 text-slate-300" />
          <p className="text-sm font-semibold text-slate-700">
            No scorecards recorded
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Capture structured ratings after each interview round for faster,
            bias-free decisions.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {scorecards.map((sc) => {
            const badge = REC_BADGE[sc.recommendation];
            return (
              <div
                key={sc.id}
                className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900">
                        {sc.roundName}
                      </h4>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      By {sc.reviewerName} ·{" "}
                      {new Date(sc.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="mr-1 rounded-lg bg-amber-50 px-2 py-1 text-xs font-extrabold text-amber-700">
                      ★ {sc.overallScore.toFixed(1)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(sc);
                        setShowForm(true);
                      }}
                      className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      title="Edit scorecard"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={deleteMutation.isPending}
                      onClick={() => deleteMutation.mutate(sc.id)}
                      className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      title="Delete scorecard"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* 4 Rubric Scores */}
                <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Technical</span>
                    <span className="font-bold text-slate-800">
                      {sc.technicalRating}/5
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Problem Solving</span>
                    <span className="font-bold text-slate-800">
                      {sc.problemSolvingRating}/5
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Communication</span>
                    <span className="font-bold text-slate-800">
                      {sc.communicationRating}/5
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Culture Fit</span>
                    <span className="font-bold text-slate-800">
                      {sc.cultureFitRating}/5
                    </span>
                  </div>
                </div>

                {(sc.strengths || sc.concerns || sc.summary) && (
                  <div className="space-y-1.5 text-xs text-slate-600">
                    {sc.strengths && (
                      <p>
                        <span className="font-semibold text-emerald-700">
                          Strengths:{" "}
                        </span>
                        {sc.strengths}
                      </p>
                    )}
                    {sc.concerns && (
                      <p>
                        <span className="font-semibold text-amber-700">
                          Concerns:{" "}
                        </span>
                        {sc.concerns}
                      </p>
                    )}
                    {sc.summary && (
                      <p className="border-t border-slate-100 pt-1.5 text-slate-700">
                        {sc.summary}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
