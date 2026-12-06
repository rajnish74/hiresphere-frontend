import React from "react";
import { Link } from "react-router-dom";
import { Check, Plus, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { JobDetailData } from "../types";
import { JobDescription } from "./JobDescription";
import type { ApplyMode } from "../hooks/useJobActions";

interface Props {
  job: JobDetailData;
  mode: ApplyMode;
  /** The signed-in candidate's skills (undefined while loading / for non-candidates). */
  candidateSkills?: string[];
}

const norm = (s: string) => s.trim().toLowerCase();

/** One single scroll: skills (with your match) then the description. */
export const JobDescriptionContent: React.FC<Props> = ({
  job,
  mode,
  candidateSkills,
}) => {
  const mine = new Set((candidateSkills ?? []).map(norm));
  const showMatch = mode === "can-apply" || mode === "applied";
  const hasProfileSkills = mine.size > 0;
  const matched = job.skills.filter((s) => mine.has(norm(s)));

  return (
    <Card className="space-y-8 p-5 shadow-xs sm:p-8">
      {job.skills.length > 0 && (
        <section aria-labelledby="skills-heading">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="skills-heading"
              className="text-base font-bold text-slate-900"
            >
              Skills required
            </h2>
            {showMatch && hasProfileSkills && (
              <span className="text-xs font-semibold text-slate-500">
                You match {matched.length} of {job.skills.length}
              </span>
            )}
          </div>

          <ul className="flex flex-wrap gap-2">
            {job.skills.map((skill) => {
              const has =
                showMatch && hasProfileSkills && mine.has(norm(skill));
              return (
                <li
                  key={skill}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                    has
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-primary-200/80 bg-primary-50/70 text-primary-700"
                  }`}
                >
                  {has && (
                    <Check
                      className="h-3 w-3"
                      aria-label="You have this skill"
                    />
                  )}
                  {skill}
                </li>
              );
            })}
          </ul>

          {/* Honest nudge instead of a silently missing match badge */}
          {mode === "can-apply" && !hasProfileSkills && candidateSkills && (
            <Link
              to="/profile?tab=skills"
              className="mt-4 flex items-center gap-2 rounded-xl border border-primary-100 bg-primary-50/50 px-4 py-3 text-xs font-semibold text-primary-700 hover:bg-primary-50"
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>Add your skills to see how well you match this role</span>
              <Plus className="ml-auto h-4 w-4 shrink-0" />
            </Link>
          )}
          {mode === "guest" && (
            <p className="mt-4 text-xs text-slate-500">
              Sign in to see how your skills match this role.
            </p>
          )}
        </section>
      )}

      <section aria-labelledby="about-role-heading">
        <h2
          id="about-role-heading"
          className="mb-3 text-base font-bold text-slate-900"
        >
          About the role
        </h2>
        <JobDescription text={job.description} />
      </section>
    </Card>
  );
};
