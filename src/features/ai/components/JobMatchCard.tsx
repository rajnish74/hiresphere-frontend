import React, { useEffect, useState } from "react";
import {
  useAddMissingSkill,
  useJobMatch,
} from "@/features/ai/hooks/useCandidateAi";
import { AiQuotaBadge } from "@/features/ai/components/AiQuotaBadge";
import { FitScoreBadge } from "@/features/ai/components/match/FitScoreBadge";
import { MatchBreakdownGrid } from "@/features/ai/components/match/MatchBreakdownGrid";
import { MatchExplanationPanel } from "@/features/ai/components/match/MatchExplanationPanel";

interface JobMatchCardProps {
  jobId: number | string;
}

export const JobMatchCard: React.FC<JobMatchCardProps> = ({ jobId }) => {
  const [wantAiExplain, setWantAiExplain] = useState(false);

  useEffect(() => {
    setWantAiExplain(false);
  }, [jobId]);

  const baseQuery = useJobMatch(jobId, false, true);
  const aiQuery = useJobMatch(jobId, true, wantAiExplain);
  const addSkill = useAddMissingSkill(jobId);

  if (baseQuery.isLoading) {
    return (
      <div className="animate-pulse space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-slate-100" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-40 rounded bg-slate-100" />
            <div className="h-3 w-64 rounded bg-slate-100" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="h-16 rounded-xl bg-slate-100" />
          <div className="h-16 rounded-xl bg-slate-100" />
          <div className="h-16 rounded-xl bg-slate-100" />
        </div>
      </div>
    );
  }

  if (baseQuery.isError || !baseQuery.data) return null;

  const data = aiQuery.data ?? baseQuery.data;

  return (
    <div className="overflow-hidden rounded-2xl border border-primary-200/70 bg-white shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-primary-50/60 via-white to-slate-50/70 px-5 py-4 sm:px-6">
        <FitScoreBadge score={data.fitScore} label={data.label} />
        <AiQuotaBadge />
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <MatchBreakdownGrid
          skills={data.skills}
          experience={data.experience}
          location={data.location}
          onAddMissingSkill={(skill) => addSkill.mutate(skill)}
          addingSkill={addSkill.isPending ? addSkill.variables : null}
        />

        <MatchExplanationPanel
          explanation={data.explanation}
          isAiLoading={aiQuery.isFetching}
          aiError={aiQuery.isError ? aiQuery.error : null}
          onExplainWithAi={() =>
            wantAiExplain ? aiQuery.refetch() : setWantAiExplain(true)
          }
          onRetryAi={() => aiQuery.refetch()}
        />
      </div>
    </div>
  );
};
