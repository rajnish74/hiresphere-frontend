import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { jobService } from "@/services/jobService";
import { candidateService } from "@/services/candidateService";
import { useAuth } from "@/context/AuthContext";
import { queryKeys } from "@/lib/queryKeys";
import { Card } from "@/components/ui/Card";
import { SmartAvatar } from "@/components/common/SmartAvatar";
import { mediaService } from "@/services/mediaService";
import { formatSalary, initials, timeAgo } from "@/lib/format";
import type { JobFlags } from "@/types/job";
import { SkillMatchPill } from "@/features/ai/components/match/SkillMatchPill";

/** Other open roles sharing at least one skill. Hidden when there are none. */
export const SimilarJobs: React.FC<{ jobId: number; skills: string[] }> = ({
  jobId,
  skills,
}) => {
  const { user } = useAuth();
  const isCandidate = user?.role === "CANDIDATE";

  const top = skills.slice(0, 3);
  const { data } = useQuery({
    queryKey: ["jobs", "similar", jobId, top],
    queryFn: () =>
      jobService.searchJobs({ skills: top, size: 5, sort: "NEWEST" }),
    enabled: top.length > 0,
    select: (res) => res.data.content.filter((j) => j.id !== jobId).slice(0, 3),
  });

  const similarIds = (data ?? []).map((j) => j.id);
  const flags = useQuery({
    queryKey: queryKeys.jobs.flags(similarIds),
    queryFn: () => candidateService.getJobFlags(similarIds),
    enabled: isCandidate && similarIds.length > 0,
    select: (res) => (res.data ?? {}) as Record<number, JobFlags>,
  });

  if (!data || data.length === 0) return null;

  return (
    <section aria-labelledby="similar-heading" className="space-y-3">
      <h2 id="similar-heading" className="text-base font-bold text-slate-900">
        Similar jobs
      </h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {data.map((j) => (
          <Link key={j.id} to={`/jobs/${j.id}`} className="group block min-w-0">
            <Card className="h-full space-y-3 overflow-hidden p-4 transition-all group-hover:border-primary-200 group-hover:shadow-md">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <SmartAvatar
                    src={
                      j.companyId
                        ? mediaService.companyLogoUrlFor(j.companyId)
                        : null
                    }
                    initials={initials(j.companyName)}
                    alt={j.companyName}
                    className="h-10 w-10 rounded-xl bg-primary-600 text-xs font-bold text-white"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900 group-hover:text-primary-600">
                      {j.title}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {j.companyName}
                    </p>
                  </div>
                </div>
                {isCandidate && (
                  <div className="shrink-0">
                    <SkillMatchPill
                      percent={flags.data?.[j.id]?.matchPercent ?? null}
                      label="match"
                    />
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-bold text-slate-800">
                  {formatSalary(
                    j.salaryMin,
                    j.salaryMax,
                    j.salaryPeriod ?? "YEAR",
                  ) ?? "Salary not disclosed"}
                </span>
                <span className="flex shrink-0 items-center gap-1 text-slate-400">
                  {timeAgo(j.publishedAt)}{" "}
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
};
