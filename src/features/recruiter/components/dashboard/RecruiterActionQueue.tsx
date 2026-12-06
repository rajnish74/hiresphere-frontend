import React from "react";
import { Card } from "@/components/ui/Card";
import { ArrowRight } from "lucide-react";
import type { ApplicationStatus } from "../../types";

interface RecruiterActionQueueProps {
  unreviewedCount: number;
  interviewCount: number;
  activeJobsCount: number;
  onSelectAction: (targetStage?: "ALL" | ApplicationStatus) => void;
  onNavigateJobs: () => void;
}

export const RecruiterActionQueue: React.FC<RecruiterActionQueueProps> = ({
  unreviewedCount,
  interviewCount,
  activeJobsCount,
  onSelectAction,
  onNavigateJobs,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary-600 animate-pulse" />
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Action Queue • Needs Your Review
          </h3>
        </div>
        <span className="text-[11px] text-slate-400 font-medium">
          Priority tasks to keep hiring velocity under 48 hours
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {/* Task 1: Unreviewed Applicants */}
        <Card
          onClick={() => onSelectAction("APPLIED")}
          className={`p-4 bg-white transition-all cursor-pointer rounded-2xl flex flex-col justify-between border group hover:shadow-md ${
            unreviewedCount > 0
              ? "border-primary-200/90 hover:border-primary-400"
              : "border-slate-200 hover:border-slate-300"
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary-600 bg-primary-50 px-2 py-0.5 rounded-md border border-primary-100 inline-block">
                Triage Queue
              </span>
              <h4 className="text-xs font-bold text-slate-900 group-hover:text-primary-600 transition-colors">
                New Applicants Awaiting Screening
              </h4>
              <p className="text-[11px] text-slate-500 line-clamp-1">
                {unreviewedCount > 0
                  ? "Incoming applications pending initial resume review."
                  : "All caught up! Zero backlog in initial screening."}
              </p>
            </div>
            <div className="text-right shrink-0">
              <span className="text-2xl font-black text-slate-900">
                {unreviewedCount}
              </span>
            </div>
          </div>

          <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-primary-600 font-bold group-hover:translate-x-0.5 transition-transform">
            <span>Review Queue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Card>

        {/* Task 2: Active Interviews */}
        <Card
          onClick={() => onSelectAction("INTERVIEW")}
          className={`p-4 bg-white transition-all cursor-pointer rounded-2xl flex flex-col justify-between border group hover:shadow-md ${
            interviewCount > 0
              ? "border-violet-200/90 hover:border-violet-400"
              : "border-slate-200 hover:border-slate-300"
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600 bg-violet-50 px-2 py-0.5 rounded-md border border-violet-100 inline-block">
                Interviewing
              </span>
              <h4 className="text-xs font-bold text-slate-900 group-hover:text-violet-600 transition-colors">
                Technical Rounds in Progress
              </h4>
              <p className="text-[11px] text-slate-500 line-clamp-1">
                {interviewCount > 0
                  ? "Candidates currently active in technical evaluation."
                  : "No candidates currently in technical interview rounds."}
              </p>
            </div>
            <div className="text-right shrink-0">
              <span className="text-2xl font-black text-slate-900">
                {interviewCount}
              </span>
            </div>
          </div>

          <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-violet-600 font-bold group-hover:translate-x-0.5 transition-transform">
            <span>View Candidates</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Card>

        {/* Task 3: Live Postings */}
        <Card
          onClick={onNavigateJobs}
          className="p-4 bg-white transition-all cursor-pointer rounded-2xl flex flex-col justify-between border border-slate-200 hover:border-emerald-300 hover:shadow-md group"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 inline-block">
                Open Requisitions
              </span>
              <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                Live Engineering Openings
              </h4>
              <p className="text-[11px] text-slate-500 line-clamp-1">
                Active postings receiving live candidate submissions.
              </p>
            </div>
            <div className="text-right shrink-0">
              <span className="text-2xl font-black text-slate-900">
                {activeJobsCount}
              </span>
            </div>
          </div>

          <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-emerald-700 font-bold group-hover:translate-x-0.5 transition-transform">
            <span>Manage Postings</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Card>
      </div>
    </div>
  );
};
