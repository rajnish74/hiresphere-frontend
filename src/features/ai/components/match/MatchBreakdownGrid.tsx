import React from "react";
import {
  Briefcase,
  CheckCircle2,
  Loader2,
  MapPin,
  Plus,
  Wrench,
} from "lucide-react";
import type {
  MatchExperienceBreakdown,
  MatchLocationBreakdown,
  MatchSkillsBreakdown,
} from "@/types/ai";
import {
  describeExperience,
  describeLocation,
  describeSkills,
} from "@/features/ai/utils/matchFormat";

interface MatchBreakdownGridProps {
  skills: MatchSkillsBreakdown;
  experience: MatchExperienceBreakdown;
  location: MatchLocationBreakdown;
  onAddMissingSkill?: (skill: string) => void;
  addingSkill?: string | null;
}

export const MatchBreakdownGrid: React.FC<MatchBreakdownGridProps> = ({
  skills,
  experience,
  location,
  onAddMissingSkill,
  addingSkill = null,
}) => {
  const items = [
    { label: "Skills", icon: Wrench, ...describeSkills(skills) },
    { label: "Experience", icon: Briefcase, ...describeExperience(experience) },
    { label: "Location", icon: MapPin, ...describeLocation(location) },
  ];

  const hasSkillsChips = skills.matched.length > 0 || skills.missing.length > 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {items.map(({ label, icon: Icon, headline, subtext }) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Icon className="h-3.5 w-3.5 text-primary-500" />
              {label}
            </div>
            <p className="mt-1.5 text-xs font-bold text-slate-900">
              {headline}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-slate-500">
              {subtext}
            </p>
          </div>
        ))}
      </div>

      {hasSkillsChips && (
        <div className="space-y-1.5">
          <div className="flex flex-wrap gap-1.5">
            {skills.matched.map((skill) => (
              <span
                key={`matched-${skill}`}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700"
              >
                <CheckCircle2 className="h-3 w-3 shrink-0" />
                {skill}
              </span>
            ))}

            {skills.missing.map((skill) => {
              const isAddingThis = addingSkill === skill;
              const isBusy = Boolean(addingSkill);

              return onAddMissingSkill ? (
                <button
                  key={`missing-${skill}`}
                  type="button"
                  disabled={isBusy}
                  onClick={() => onAddMissingSkill(skill)}
                  title={`Add ${skill} to your profile`}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-dashed border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:border-primary-400 hover:bg-primary-50 hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isAddingThis ? (
                    <Loader2 className="h-3 w-3 shrink-0 animate-spin text-primary-600" />
                  ) : (
                    <Plus className="h-3 w-3 shrink-0 text-slate-400" />
                  )}
                  {skill}
                </button>
              ) : (
                <span
                  key={`missing-${skill}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-500"
                >
                  {skill}
                </span>
              );
            })}
          </div>

          {skills.missing.length > 0 && onAddMissingSkill && (
            <p className="text-[11px] text-slate-400">
              Have any of the dashed skills? Click to add them to your profile
              and recalculate your fit.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
