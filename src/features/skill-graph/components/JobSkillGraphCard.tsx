import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Network,
} from "lucide-react";
import { skillGraphService } from "@/services/skillGraphService";
import { SkillGraphMatchBreakdown } from "./SkillGraphMatchBreakdown";

interface Props {
  jobId: number;
}

export const JobSkillGraphCard: React.FC<Props> = ({ jobId }) => {
  const [expanded, setExpanded] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["skill-graph", "job-match", jobId],
    queryFn: () => skillGraphService.matchMeToJob(jobId),
    enabled: Number.isFinite(jobId) && jobId > 0,
  });

  if (isLoading) {
    return <div className="h-14 animate-pulse rounded-2xl bg-slate-100" />;
  }

  if (isError || !data || data.items.length === 0) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex flex-1 cursor-pointer items-center gap-3 text-left"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Network className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Skill Graph Match: {data.graphScore}%
              </h3>
              {data.scoreLift > 0 && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                  <ArrowUpRight className="h-3 w-3" />+{data.scoreLift}% lift
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {data.exactCount} direct · {data.inferredCount} transferable ·{" "}
              {data.missingCount} gaps
            </p>
          </div>
        </button>

        <div className="flex items-center gap-3">
          <Link
            to="/skill-graph"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Ontology <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {expanded ? "Hide" : "Breakdown"}
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-slate-100 p-5">
          <SkillGraphMatchBreakdown data={data} />
        </div>
      )}
    </section>
  );
};
