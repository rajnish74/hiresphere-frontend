import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  Layers,
  MapPin,
  XCircle,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { humanizeEnum, initials, timeAgo } from "@/lib/format";
import type { SavedJobItem } from "../hooks/useSavedJobs";
import { SkillMatchPill } from "@/features/ai/components/match/SkillMatchPill";

interface Props {
  job: SavedJobItem;
  removing?: boolean;
  onRemove: (job: SavedJobItem) => void;
}

export const SavedJobCard: React.FC<Props> = ({ job, removing, onRemove }) => {
  const navigate = useNavigate();

  return (
    <Card
      className={`flex flex-col justify-between p-5 transition-all duration-200 ${
        job.open ? "hover:border-primary-200 hover:shadow-md" : "bg-slate-50/70"
      } ${removing ? "opacity-50" : ""}`}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white shadow-xs ${
                job.open ? "bg-primary-600" : "bg-slate-400"
              }`}
            >
              {initials(job.company)}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900">
                {job.open ? (
                  <Link
                    to={`/jobs/${job.jobId}`}
                    className="transition-colors hover:text-primary-600"
                  >
                    {job.title}
                  </Link>
                ) : (
                  <span className="text-slate-600">{job.title}</span>
                )}
              </h3>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-slate-500">
                <span className="truncate">{job.company}</span>
                {job.location && (
                  <>
                    <span aria-hidden="true">•</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-slate-400" />{" "}
                      {job.location}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onRemove(job)}
            disabled={removing}
            aria-label={`Remove ${job.title} from saved jobs`}
            title="Remove from saved jobs"
            className="shrink-0 cursor-pointer rounded-xl bg-primary-50 p-2 text-primary-600 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed"
          >
            <Bookmark className="h-4 w-4 fill-current" />
          </button>
        </div>

        {job.open ? (
          <div className="flex flex-wrap items-center gap-2">
            {[
              job.jobType && { icon: Briefcase, text: job.jobType },
              job.workMode && { icon: Layers, text: job.workMode },
              job.experience && { icon: null, text: job.experience },
            ]
              .filter(
                (t): t is { icon: typeof Briefcase | null; text: string } =>
                  Boolean(t),
              )
              .map(({ icon: Icon, text }) => (
                <span
                  key={text}
                  className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                >
                  {Icon && <Icon className="h-3 w-3 text-slate-400" />} {text}
                </span>
              ))}
            {job.applicationStatus && (
              <span className="inline-flex items-center gap-1 rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 text-[11px] font-bold text-primary-700">
                <CheckCircle2 className="h-3 w-3" /> Applied ·{" "}
                {humanizeEnum(job.applicationStatus)}
              </span>
            )}
            <SkillMatchPill percent={job.matchPercent} size="sm" />
          </div>
        ) : (
          <p className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-medium text-slate-500 ring-1 ring-slate-200">
            <XCircle className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            This job is no longer accepting applications.
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="min-w-0">
          {job.open && (
            <span className="block truncate text-sm font-extrabold text-slate-900">
              {job.salary ?? "Salary not disclosed"}
            </span>
          )}
          <span className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
            <Clock className="h-3 w-3" /> Saved {timeAgo(job.savedAt)}
          </span>
        </div>

        {job.open && (
          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/jobs/${job.jobId}`)}
              className="h-9 cursor-pointer rounded-xl px-3 text-xs"
            >
              Details
            </Button>
            {job.applicationStatus ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => navigate("/applications")}
                className="h-9 cursor-pointer rounded-xl border-primary-200 bg-primary-50 px-3.5 text-xs font-semibold text-primary-700"
              >
                Track
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => navigate(`/jobs/${job.jobId}/apply`)}
                className="h-9 cursor-pointer rounded-xl px-3.5 text-xs font-semibold"
              >
                Apply <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};
