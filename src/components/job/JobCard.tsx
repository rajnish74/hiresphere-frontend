import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Bookmark, CheckCircle2, MapPin } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SmartAvatar } from "@/components/common/SmartAvatar";
import { mediaService } from "@/services/mediaService";
import { humanizeEnum } from "@/lib/format";
import type { JobItem } from "@/features/jobs/types";
import { SkillMatchPill } from "@/features/ai/components/match/SkillMatchPill";

interface JobCardProps {
  job: JobItem;
  onSaveToggle?: (id: number) => void;
  /** Hide the bookmark (e.g. on the public landing page). */
  showSave?: boolean;
}

const MAX_SKILLS = 5;

// Colour the applied badge by outcome instead of one blue for everything.
function statusStyle(status: string): string {
  switch (status.toUpperCase()) {
    case "REJECTED":
    case "WITHDRAWN":
      return "border-rose-200 bg-rose-50 text-rose-700";
    case "OFFER":
    case "HIRED":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    default:
      return "border-primary-200 bg-primary-50 text-primary-700";
  }
}

export const JobCard: React.FC<JobCardProps> = ({
  job,
  onSaveToggle,
  showSave = true,
}) => {
  const navigate = useNavigate();
  const shownSkills = job.skills.slice(0, MAX_SKILLS);
  const extraSkills = job.skills.length - shownSkills.length;

  return (
    <Card className="p-4 transition-all duration-200 hover:border-primary-200 hover:shadow-md sm:p-5">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3 sm:gap-4">
            <SmartAvatar
              src={
                job.companyId
                  ? mediaService.companyLogoUrlFor(job.companyId)
                  : null
              }
              initials={job.logo}
              alt={job.company}
              className={`h-12 w-12 rounded-xl ${job.logoBg} text-base font-bold text-white shadow-xs`}
            />

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  <Link
                    to={`/jobs/${job.id}`}
                    className="transition-colors hover:text-primary-600"
                  >
                    {job.title}
                  </Link>
                </h3>

                {job.applicationStatus && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusStyle(job.applicationStatus)}`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Applied · {humanizeEnum(job.applicationStatus)}
                  </span>
                )}
              </div>

              <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs font-medium text-slate-500">
                {job.companyId ? (
                  <Link
                    to={`/companies/${job.companyId}`}
                    className="hover:text-primary-600 hover:underline"
                  >
                    {job.company}
                  </Link>
                ) : (
                  <span>{job.company}</span>
                )}

                {job.isVerified && (
                  <span title="Verified employer" className="inline-flex">
                    <CheckCircle2
                      className="h-3.5 w-3.5 text-emerald-500"
                      aria-label="Verified employer"
                    />
                  </span>
                )}

                <span aria-hidden="true">•</span>

                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />{" "}
                  {job.location}
                </span>
              </p>
            </div>
          </div>

          {showSave && (
            <button
              type="button"
              onClick={() => onSaveToggle?.(job.id)}
              aria-label={job.isSaved ? "Remove from saved jobs" : "Save job"}
              aria-pressed={job.isSaved}
              title={job.isSaved ? "Remove bookmark" : "Bookmark job"}
              className={`shrink-0 cursor-pointer rounded-xl border p-2 transition-all ${
                job.isSaved
                  ? "border-primary-200 bg-primary-50 text-primary-600"
                  : "border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-700"
              }`}
            >
              <Bookmark
                className="h-4 w-4"
                fill={job.isSaved ? "currentColor" : "none"}
              />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[job.jobType, job.workMode, job.experience].map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
            >
              {tag}
            </span>
          ))}

          {shownSkills.length > 0 && (
            <div className="mx-1 hidden h-4 w-px bg-slate-200 sm:block" />
          )}

          {shownSkills.map((skill) => (
            <span
              key={skill}
              className="rounded-md border border-primary-100 bg-primary-50/50 px-2.5 py-1 text-xs font-semibold text-primary-700"
            >
              {skill}
            </span>
          ))}

          {extraSkills > 0 && (
            <span
              className="px-1 text-xs font-semibold text-slate-400"
              title={job.skills.slice(MAX_SKILLS).join(", ")}
            >
              +{extraSkills} more
            </span>
          )}
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-base font-extrabold text-slate-900">
              {job.salary ?? "Salary not disclosed"}
            </span>

            <span className="text-xs text-slate-400">{job.postedTime}</span>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            <SkillMatchPill percent={job.matchScore} size="sm" />

            <Button
              onClick={() => navigate(`/jobs/${job.id}`)}
              size="sm"
              className="h-9 cursor-pointer rounded-lg px-4 text-xs font-semibold"
            >
              {job.applicationStatus ? "View details" : "View job"}{" "}
              <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
