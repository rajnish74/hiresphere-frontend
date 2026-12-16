import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Network } from "lucide-react";
import { skillGraphService } from "@/services/skillGraphService";
import { SkillGraphMatchBreakdown } from "./components/SkillGraphMatchBreakdown";

interface Props {
  jobId: number;
  candidateUserId: number;
}

export const RecruiterCandidateSkillGraphCard: React.FC<Props> = ({
  jobId,
  candidateUserId,
}) => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["skill-graph", "recruiter", jobId, candidateUserId],
    queryFn: () =>
      skillGraphService.matchCandidateForRecruiter(jobId, candidateUserId),
    enabled: jobId > 0 && candidateUserId > 0,
  });

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="h-4 w-44 animate-pulse rounded bg-slate-200" />
        <div className="mt-3 h-20 animate-pulse rounded-xl bg-slate-100" />
      </div>
    );
  }

  if (isError || !data || data.items.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <Network className="h-4 w-4" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-slate-900">
            Skill Graph Ontology Match
          </h4>
          <p className="text-[11px] text-slate-500">
            Naive keyword score vs. transferable skill graph score
          </p>
        </div>
      </div>

      <SkillGraphMatchBreakdown data={data} />
    </div>
  );
};
