import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, ChevronDown, ChevronUp, Network } from "lucide-react";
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
  const [expanded, setExpanded] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["skill-graph", "recruiter", jobId, candidateUserId],
    queryFn: () =>
      skillGraphService.matchCandidateForRecruiter(jobId, candidateUserId),
    enabled: jobId > 0 && candidateUserId > 0,
  });

  if (isLoading) {
    return <div className="h-12 animate-pulse rounded-2xl bg-slate-100" />;
  }

  if (isError || !data || data.items.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-3 text-left transition hover:bg-slate-50"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Network className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-slate-900">
                Skill Graph: {data.graphScore}%
              </span>
              {data.scoreLift > 0 && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  <ArrowUpRight className="h-3 w-3" />+{data.scoreLift}% vs
                  Naive
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500">
              {data.exactCount} direct · {data.inferredCount} transferable ·{" "}
              {data.missingCount} gaps
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600">
          {expanded ? "Hide" : "Details"}
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </span>
      </button>

      {expanded && (
        <div className="border-t border-slate-100 p-4">
          <SkillGraphMatchBreakdown data={data} />
        </div>
      )}
    </div>
  );
};
