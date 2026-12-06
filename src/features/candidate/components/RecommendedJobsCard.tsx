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
    <Card className="p-0 overflow-hidden shadow-xs">
      <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-white">
        <div>
          <div className="flex items-center gap-1.5">
            <h2 className="text-sm font-bold text-slate-900">
              Latest openings
            </h2>
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Freshly posted by verified employers
          </p>
        </div>
        <button
          onClick={() => navigate("/jobs")}
          className="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1"
        >
          Explore jobs <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="divide-y divide-slate-100">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="p-5 hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 text-primary-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                {job.logo}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-sm font-bold text-slate-900">
                    {job.role}
                  </h4>
                  <SkillMatchPill percent={job.matchPercent} />
                </div>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <span>{job.company}</span> •{" "}
                  <MapPin className="w-3 h-3 text-slate-400" /> {job.location}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] text-slate-600">
                  <span className="bg-slate-100 px-2 py-0.5 rounded font-medium">
                    {job.type}
                  </span>
                  <span className="bg-slate-100 px-2 py-0.5 rounded font-medium">
                    {job.workMode}
                  </span>
                  <span className="bg-slate-100 px-2 py-0.5 rounded font-medium">
                    {job.exp}
                  </span>
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="text-sm font-extrabold text-slate-900 block">
                {job.salary}
              </span>
              <button
                onClick={() => navigate(`/jobs/${job.id}`)}
                className="text-xs text-primary-600 hover:text-primary-700 font-bold mt-2 inline-flex items-center gap-1"
              >
                View <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
