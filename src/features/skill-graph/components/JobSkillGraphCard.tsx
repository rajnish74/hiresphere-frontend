import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Network } from "lucide-react";
import { skillGraphService } from "@/services/skillGraphService";
import { SkillGraphMatchBreakdown } from "./SkillGraphMatchBreakdown";

interface Props {
  jobId: number;
}

export const JobSkillGraphCard: React.FC<Props> = ({ jobId }) => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["skill-graph", "job-match", jobId],
    queryFn: () => skillGraphService.matchMeToJob(jobId),
    enabled: Number.isFinite(jobId) && jobId > 0,
  });

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="h-5 w-48 animate-pulse rounded bg-slate-200" />
        <div className="mt-3 h-20 animate-pulse rounded-xl bg-slate-100" />
      </div>
    );
  }

  if (isError || !data || data.items.length === 0) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Network className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Skill Graph Ontology Match
            </h3>
            <p className="text-xs text-slate-500">
              Transferable skills & alias credit beyond exact keyword matching
            </p>
          </div>
        </div>

        <Link
          to="/skill-graph"
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Explore Ontology <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <SkillGraphMatchBreakdown data={data} />
    </section>
  );
};
