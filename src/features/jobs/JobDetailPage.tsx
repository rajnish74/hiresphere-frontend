import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Flag, SearchX, Share2 } from "lucide-react";
import { toast } from "sonner";
import { jobService } from "@/services/jobService";
import { candidateService } from "@/services/candidateService";
import { publicService } from "@/services/publicService";
import { useAuth } from "@/context/AuthContext";
import { queryKeys } from "@/lib/queryKeys";
import { getErrorMessage, getErrorStatus } from "@/lib/errors";
import {
  formatExperience,
  formatSalary,
  humanizeEnum,
  timeAgo,
} from "@/lib/format";
import { EmptyState, ErrorState, PageLoader } from "@/components/common/states";
import { Button } from "@/components/ui/Button";
import type { JobFlags, PublicJobDetail } from "@/types/job";
import { JobActions, JobDetailHeader } from "./components/JobDetailHeader";
import { JobDescriptionContent } from "./components/JobDescriptionContent";
import { JobCompanySidebar } from "./components/JobCompanySidebar";
import { JobHighlightsSidebar } from "./components/JobHighlightsSidebar";
import { SimilarJobs } from "./components/SimilarJobs";
import { useJobActions } from "./hooks/useJobActions";
import type { JobDetailData } from "./types";
import { JobMatchCard } from "@/features/ai/components/JobMatchCard";
import { ReportJobModal } from "./components/ReportJobModal";

export const JobDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isCandidate = user?.role === "CANDIDATE";
  const [isReportOpen, setIsReportOpen] = useState(false);

  const jobQuery = useQuery({
    queryKey: queryKeys.jobs.detail(id ?? ""),
    queryFn: () => jobService.getJobDetail(id as string),
    enabled: Boolean(id),
    select: (res) => res.data as PublicJobDetail,
  });
  const detail = jobQuery.data;

  // Per-candidate flags: saved, applied status, skill-match %.
  const flagsQuery = useQuery({
    queryKey: queryKeys.jobs.flags([Number(id)]),
    queryFn: () => candidateService.getJobFlags([Number(id)]),
    enabled: isCandidate && Boolean(detail),
    select: (res) => (res.data as Record<number, JobFlags>)[Number(id)],
  });

  // The candidate's own skills, to show which required skills they already have.
  const skillsQuery = useQuery({
    queryKey: ["candidate", "skills"],
    queryFn: candidateService.getProfile,
    enabled: isCandidate,
    select: (res) => (res.data?.skills ?? []) as string[],
  });

  const companyQuery = useQuery({
    queryKey: ["public", "company", detail?.companyId],
    queryFn: () => publicService.getCompanyProfile(detail!.companyId),
    enabled: Boolean(detail?.companyId),
    select: (res) => res.data,
  });

  const job = useMemo<JobDetailData | null>(() => {
    if (!detail) return null;
    const company = companyQuery.data;
    const flags = flagsQuery.data;
    return {
      id: String(detail.id),
      title: detail.title,
      company: detail.companyName,
      isVerified: true,
      location: detail.location || "Location not specified",
      jobType: humanizeEnum(detail.jobType),
      workMode: humanizeEnum(detail.workMode),
      experience: formatExperience(
        detail.minExperienceYears,
        detail.maxExperienceYears,
      ),
      salary: formatSalary(
        detail.salaryMin,
        detail.salaryMax,
        detail.salaryPeriod ?? "YEAR",
      ),
      postedTime: timeAgo(detail.publishedAt),
      applicants: detail.applicants,
      matchScore: flags?.matchPercent ?? null,
      applicationStatus: flags?.applicationStatus ?? null,
      expiresAt: detail.expiresAt,
      isSaved: flags?.saved ?? false,
      skills: detail.skills,
      description: detail.description ?? "",
      responsibilities: [],
      requirements: [],
      benefits: [],
      companyInfo: {
        id: detail.companyId,
        name: detail.companyName,
        description: company?.description,
        location: company?.location,
        industry: company?.industry,
        website: company?.website,
      },
    };
  }, [detail, companyQuery.data, flagsQuery.data]);

  // Hook must run on every render, so feed it a safe placeholder until loaded.
  const actions = useJobActions({
    id: id ?? "",
    applicationStatus: job?.applicationStatus,
    isSaved: job?.isSaved ?? false,
  });

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied", {
        description: "Job URL copied to your clipboard.",
      });
    } catch {
      toast.error("Could not copy the link");
    }
  };

  if (jobQuery.isLoading) return <PageLoader label="Loading job..." />;

  if (jobQuery.isError) {
    return getErrorStatus(jobQuery.error) === 404 ? (
      <EmptyState
        icon={<SearchX className="h-6 w-6" />}
        title="This job is no longer available"
        description="It may have been closed or removed by the employer."
        action={
          <Button onClick={() => navigate("/jobs")} className="cursor-pointer">
            Browse open jobs
          </Button>
        }
      />
    ) : (
      <ErrorState
        message={getErrorMessage(jobQuery.error)}
        onRetry={() => jobQuery.refetch()}
      />
    );
  }

  if (!job) return null;

  const actionProps = {
    mode: actions.mode,
    onApply: actions.apply,
    onToggleSave: actions.toggleSave,
    onTrack: actions.track,
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-28 lg:pb-16">
      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-2"
        >
          <button
            type="button"
            onClick={() => navigate("/jobs")}
            className="flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap font-semibold text-slate-600 transition-colors hover:text-primary-600"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" /> Back to jobs
          </button>
          <span aria-hidden="true" className="hidden sm:inline">
            /
          </span>
          <span className="hidden max-w-xs truncate font-bold text-slate-800 sm:inline">
            {job.title}
          </span>
        </nav>

        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          {isCandidate && (
            <button
              type="button"
              onClick={() => setIsReportOpen(true)}
              className="flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap font-semibold text-slate-500 transition-colors hover:text-rose-600"
            >
              <Flag className="h-3.5 w-3.5 shrink-0" /> Report
            </button>
          )}
          <button
            type="button"
            onClick={handleShare}
            className="flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap font-semibold text-slate-500 transition-colors hover:text-primary-600"
          >
            <Share2 className="h-3.5 w-3.5 shrink-0" /> Share
          </button>
        </div>
      </div>

      <JobDetailHeader job={job} {...actionProps} />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2 space-y-6">
          {isCandidate && <JobMatchCard jobId={job.id} />}
          <JobDescriptionContent
            job={job}
            mode={actions.mode}
            candidateSkills={skillsQuery.data}
          />
        </div>

        <div className="min-w-0 space-y-5 lg:sticky lg:top-24">
          <JobHighlightsSidebar
            postedTime={job.postedTime}
            applicants={job.applicants}
            jobType={job.jobType}
            workMode={job.workMode}
            experience={job.experience}
            salary={job.salary}
            expiresAt={job.expiresAt}
          />
          <JobCompanySidebar company={job.companyInfo} />
        </div>
      </div>

      <SimilarJobs jobId={Number(job.id)} skills={job.skills} />

      {/* Mobile: the actions stay reachable after a long description */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-slate-900">
              {job.title}
            </p>
            <p className="truncate text-[11px] text-slate-500">
              {job.salary ?? job.company}
            </p>
          </div>
          <JobActions job={job} compact {...actionProps} />
        </div>
      </div>

      {isCandidate && (
        <ReportJobModal
          isOpen={isReportOpen}
          jobId={job.id}
          jobTitle={job.title}
          onClose={() => setIsReportOpen(false)}
        />
      )}
    </div>
  );
};
