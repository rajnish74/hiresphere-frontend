import React from "react";
import { Card } from "@/components/ui/Card";
import {
  Briefcase,
  Users,
  CheckCircle2,
  Calendar,
  Award,
  XCircle,
  ArrowRight,
} from "lucide-react";

export type StatsFilterKey =
  | "ALL_APPLICANTS"
  | "ACTIVE_JOBS"
  | "SHORTLISTED"
  | "INTERVIEW"
  | "HIRED"
  | "REJECTED";

interface RecruiterStatsRowProps {
  activeJobsCount: number;
  totalApplicantsCount: number;
  shortlistedCount: number;
  interviewsCount: number;
  hiredCount: number;
  rejectedCount: number;
  activeFilter?: StatsFilterKey;
  onSelectFilter: (key: StatsFilterKey) => void;
}

export const RecruiterStatsRow: React.FC<RecruiterStatsRowProps> = ({
  activeJobsCount,
  totalApplicantsCount,
  shortlistedCount,
  interviewsCount,
  hiredCount,
  rejectedCount,
  activeFilter = "ALL_APPLICANTS",
  onSelectFilter,
}) => {
  const stats: {
    key: StatsFilterKey;
    title: string;
    count: number;
    trend: string;
    icon: React.ReactNode;
    activeBorder: string;
    activeBg: string;
  }[] = [
    {
      key: "ACTIVE_JOBS",
      title: "Active Jobs",
      count: activeJobsCount,
      trend: "Live on portal",
      icon: <Briefcase className="w-4 h-4 text-primary-600" />,
      activeBorder: "border-primary-500 ring-2 ring-primary-500/20",
      activeBg: "bg-primary-50/40",
    },
    {
      key: "ALL_APPLICANTS",
      title: "Applicants",
      count: totalApplicantsCount,
      trend: "Across all roles",
      icon: <Users className="w-4 h-4 text-blue-600" />,
      activeBorder: "border-blue-500 ring-2 ring-blue-500/20",
      activeBg: "bg-blue-50/40",
    },
    {
      key: "SHORTLISTED",
      title: "Shortlisted",
      count: shortlistedCount,
      trend: "Passed screening",
      icon: <CheckCircle2 className="w-4 h-4 text-amber-600" />,
      activeBorder: "border-amber-500 ring-2 ring-amber-500/20",
      activeBg: "bg-amber-50/40",
    },
    {
      key: "INTERVIEW",
      title: "Interviews",
      count: interviewsCount,
      trend: "In technical review",
      icon: <Calendar className="w-4 h-4 text-violet-600" />,
      activeBorder: "border-violet-500 ring-2 ring-violet-500/20",
      activeBg: "bg-violet-50/40",
    },
    {
      key: "HIRED",
      title: "Hired",
      count: hiredCount,
      trend: "Accepted talent",
      icon: <Award className="w-4 h-4 text-emerald-600" />,
      activeBorder: "border-emerald-500 ring-2 ring-emerald-500/20",
      activeBg: "bg-emerald-50/40",
    },
    {
      key: "REJECTED",
      title: "Declined",
      count: rejectedCount,
      trend: "Archived applicants",
      icon: <XCircle className="w-4 h-4 text-rose-500" />,
      activeBorder: "border-rose-500 ring-2 ring-rose-500/20",
      activeBg: "bg-rose-50/40",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
      {stats.map((s) => {
        const isSelected = activeFilter === s.key;

        return (
          <Card
            key={s.key}
            onClick={() => onSelectFilter(s.key)}
            className={`p-3.5 sm:p-4 bg-white transition-all cursor-pointer rounded-2xl flex flex-col justify-between group relative overflow-hidden ${
              isSelected
                ? `${s.activeBorder} ${s.activeBg} shadow-md`
                : "border-slate-200/90 hover:border-slate-300 hover:shadow-xs"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-600 whitespace-nowrap">
                {s.title}
              </span>
              <div className="p-1 rounded-lg bg-slate-50 group-hover:bg-white transition-colors shrink-0">
                {s.icon}
              </div>
            </div>

            <div>
              <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {s.count}
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-[10px] text-slate-400 font-medium truncate">
                  {s.trend}
                </span>
                <ArrowRight
                  className={`w-3 h-3 transition-transform ${
                    isSelected
                      ? "text-slate-900 translate-x-0.5"
                      : "text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5"
                  }`}
                />
              </div>
            </div>

            {isSelected && (
              <span className="absolute bottom-0 left-0 right-0 h-1 bg-current opacity-80" />
            )}
          </Card>
        );
      })}
    </div>
  );
};
