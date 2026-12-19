import React from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { ArrowRight, MapPin, Sparkles } from "lucide-react";
import { SkillMatchPill } from "@/features/ai/components/match/SkillMatchPill";
import type { RecommendedJobItem } from "../types";

interface RecommendedJobsProps {
  jobs: RecommendedJobItem[];
}

export const RecommendedJobsCard: React.FC<RecommendedJobsProps> = ({
  jobs,
}) => {
  const navigate = useNavigate();

  return (
    <Card className="overflow-hidden p-0 shadow-xs">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-white p-4 sm:p-5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h2 className="text-sm font-bold text-slate-900">
              Latest openings
            </h2>
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-500" />
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Freshly posted by verified employers
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/jobs")}
          className="flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap text-xs font-bold text-primary-600 hover:text-primary-700"
        >
          Explore jobs <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </button>
      </div>

      <div className="divide-y divide-slate-100">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="flex flex-col gap-3 p-4 transition-colors hover:bg-slate-50/80 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-5"
          >
            <div className="flex min-w-0 items-start gap-3 sm:gap-3.5">
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary-100 bg-primary-50 text-xs font-bold text-primary-700">
                {job.logo}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-sm font-bold text-slate-900">
                    {job.role}
                  </h4>
                  <SkillMatchPill percent={job.matchPercent} />
                </div>
                <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500">
                  <span>{job.company}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                    {job.location}
                  </span>
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] text-slate-600">
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-medium">
                    {job.type}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-medium">
                    {job.workMode}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-medium">
                    {job.exp}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 sm:block sm:shrink-0 sm:border-0 sm:pt-0 sm:text-right">
              <span className="block text-sm font-extrabold text-slate-900">
                {job.salary}
              </span>
              <button
                type="button"
                onClick={() => navigate(`/jobs/${job.id}`)}
                className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap text-xs font-bold text-primary-600 hover:text-primary-700 sm:mt-2"
              >
                View <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
