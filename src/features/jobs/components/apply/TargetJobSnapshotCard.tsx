import React from "react";

import { Card } from "@/components/ui/Card";

import { MapPin, Briefcase } from "lucide-react";
import { SkillMatchPill } from "@/features/ai/components/match/SkillMatchPill";

interface TargetJobSnapshotProps {
  title: string;
  company: string;
  location: string;
  salary: string;
  jobType: string;
  matchPercent?: number | null;
  workMode?: string;
}

export const TargetJobSnapshotCard: React.FC<TargetJobSnapshotProps> = ({
  title,
  company,
  location,
  salary,
  jobType,
  matchPercent,
  workMode,
}) => {
  const companyInitials = (company || "CO")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <Card className="p-5 shadow-xs space-y-4 bg-slate-50/80 border-slate-200">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
          Target Opening
        </span>
        <SkillMatchPill percent={matchPercent} />
      </div>

      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-primary-600 to-violet-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-2xs">
          {companyInitials}
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="text-xs font-bold text-slate-900 truncate">{title}</h4>
          <p className="text-[11px] text-slate-500 font-medium truncate">
            {company}
          </p>
        </div>
      </div>

      <div className="space-y-2 pt-2 border-t border-slate-200/70 text-xs">
        <div className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg w-fit text-xs border border-emerald-200/80">
          {salary}
        </div>

        <div className="space-y-1.5 text-slate-600 pt-1">
          <p className="flex items-center gap-2 text-[11px]">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{location}</span>
          </p>
          <p className="flex items-center gap-2 text-[11px]">
            <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>
              {jobType} {workMode ? `• ${workMode}` : ""}
            </span>
          </p>
        </div>
      </div>
    </Card>
  );
};
