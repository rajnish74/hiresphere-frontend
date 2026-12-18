import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  Layers,
  MapPin,
  Sparkles,
  Timer,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SmartAvatar } from "@/components/common/SmartAvatar";
import { mediaService } from "@/services/mediaService";
import { daysUntil, humanizeEnum, initials } from "@/lib/format";
import type { JobDetailData } from "../types";
import type { ApplyMode } from "../hooks/useJobActions";

interface JobDetailHeaderProps {
  job: JobDetailData;
  mode: ApplyMode;
  onApply: () => void;
  onToggleSave: () => void;
  onTrack: () => void;
}

/** Shared by the header and the mobile bottom bar. */
export const JobActions: React.FC<
  Omit<JobDetailHeaderProps, "job"> & { job: JobDetailData; compact?: boolean }
> = ({ job, mode, onApply, onToggleSave, onTrack, compact }) => {
  const size = "h-10 sm:h-11 text-xs";
  return (
    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
      {mode !== "employer" && (
        <Button
          variant="outline"
          size="md"
          onClick={onToggleSave}
          aria-pressed={job.isSaved}
          aria-label={job.isSaved ? "Remove from saved jobs" : "Save job"}
          className={`${size} shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-3 font-semibold sm:px-4 ${
            job.isSaved
              ? "border-primary-200 bg-primary-50 text-primary-600"
              : ""
          }`}
        >
          <Bookmark
            className="h-4 w-4 sm:mr-1.5"
            fill={job.isSaved ? "currentColor" : "none"}
          />
          <span className={compact ? "hidden sm:inline" : ""}>
            {job.isSaved ? "Saved" : "Save"}
          </span>
        </Button>
      )}

      {mode === "applied" ? (
        <>
          <span className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-xs font-bold text-emerald-700 sm:h-11 sm:px-4">
            <CheckCircle2 className="h-4 w-4" />
            {compact
              ? "Applied"
              : `Applied · ${humanizeEnum(job.applicationStatus)}`}
          </span>
          <Button
            variant="outline"
            size="md"
            onClick={onTrack}
            className={`${size} shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-3.5 font-bold sm:px-4`}
          >
            Track
          </Button>
        </>
      ) : mode === "employer" ? (
        <span className="inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-500 sm:h-11 sm:px-4">
          Employer view
        </span>
      ) : (
        <Button
          size="md"
          onClick={onApply}
          className={`${size} shrink-0 cursor-pointer whitespace-nowrap rounded-xl font-bold shadow-md shadow-primary-600/10 ${
            compact ? "px-4" : "px-6"
          }`}
        >
          {mode === "guest"
            ? compact
              ? "Sign in"
              : "Sign in to apply"
            : "Apply now"}{" "}
          <ArrowRight className="ml-1.5 h-4 w-4 shrink-0" />
        </Button>
      )}
    </div>
  );
};

export const JobDetailHeader: React.FC<JobDetailHeaderProps> = (props) => {
  const { job } = props;
  const left = daysUntil(job.expiresAt);
  const closingSoon = left !== null && left >= 0 && left <= 7;

  return (
    <Card className="space-y-5 p-5 shadow-xs sm:p-8">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="flex items-start gap-4 sm:gap-5">
          <SmartAvatar
            src={
              job.companyInfo.id
                ? mediaService.companyLogoUrlFor(job.companyInfo.id)
                : null
            }
            initials={initials(job.company)}
            alt={job.company}
            className="h-14 w-14 rounded-2xl bg-primary-600 text-xl font-extrabold text-white shadow-md"
          />

          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                {job.title}
              </h1>
              {closingSoon && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                  <Timer className="h-3 w-3" />{" "}
                  {left === 0
                    ? "Closes today"
                    : `Closes in ${left} day${left === 1 ? "" : "s"}`}
                </span>
              )}
            </div>

            <p className="flex flex-wrap items-center gap-x-2 text-sm font-semibold text-slate-600">
              {job.companyInfo.id ? (
                <Link
                  to={`/companies/${job.companyInfo.id}`}
                  className="hover:text-primary-600 hover:underline"
                >
                  {job.company}
                </Link>
              ) : (
                <span>{job.company}</span>
              )}
              {job.isVerified && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Verified employer
                </span>
              )}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs font-medium text-slate-500">
              <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-sm font-extrabold text-emerald-700">
                {job.salary ?? "Salary not disclosed"}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-400" /> {job.location}
              </span>
              <span className="flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5 text-slate-400" />{" "}
                {job.jobType}
              </span>
              <span className="flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-slate-400" /> {job.workMode}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400" />{" "}
                {job.experience}
              </span>
              {job.matchScore !== null && (
                <span
                  title="Share of required skills that match your profile"
                  className="inline-flex items-center gap-1 rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 font-bold text-primary-700"
                >
                  <Sparkles className="h-3 w-3" /> {job.matchScore}% skill match
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Desktop actions. On mobile they live in the sticky bottom bar. */}
        <div className="hidden shrink-0 lg:block">
          <JobActions {...props} />
        </div>
      </div>
    </Card>
  );
};
