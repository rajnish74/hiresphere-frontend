import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { publicService } from "@/services/publicService";
import { jobService, type SearchJobsParams } from "@/services/jobService";
import { candidateService } from "@/services/candidateService";
import { useAuth } from "@/context/AuthContext";
import { queryKeys } from "@/lib/queryKeys";
import { toJobItem } from "@/features/jobs/mappers";
import type { JobFlags } from "@/types/job";

export function usePublicStats() {
  return useQuery({
    queryKey: queryKeys.public.stats,
    queryFn: publicService.getStats,
    staleTime: 5 * 60_000,
    select: (res) => res?.data,
  });
}

export function useTopCompanies(limit = 6) {
  return useQuery({
    queryKey: queryKeys.public.topCompanies(limit),
    queryFn: () => publicService.getTopCompanies(limit),
    staleTime: 5 * 60_000,
    select: (res) => (Array.isArray(res?.data) ? res.data : []),
  });
}

export type FeaturedTab = "All" | "Remote" | "Full time";

const TAB_PARAMS: Record<FeaturedTab, Partial<SearchJobsParams>> = {
  All: {},
  Remote: { workMode: ["REMOTE"] },
  "Full time": { jobType: ["FULL_TIME"] },
};

/** Newest published jobs; the tab filters on the SERVER, not on 4 cached rows. */
export function useFeaturedJobs(tab: FeaturedTab, size = 4) {
  const { user } = useAuth();
  const isCandidate = user?.role === "CANDIDATE";

  const params: SearchJobsParams = { size, sort: "NEWEST", ...TAB_PARAMS[tab] };
  const query = useQuery({
    queryKey: queryKeys.jobs.search(params),
    queryFn: () => jobService.searchJobs(params),
    placeholderData: keepPreviousData,
  });

  const rawJobs = query.data?.data?.content ?? [];
  const ids = rawJobs.map((j) => j.id);

  const flags = useQuery({
    queryKey: queryKeys.jobs.flags(ids),
    queryFn: () => candidateService.getJobFlags(ids),
    enabled: isCandidate && ids.length > 0,
    select: (res) => (res?.data ?? {}) as Record<number, JobFlags>,
  });

  return {
    ...query,
    data: query.data?.data
      ? {
          jobs: rawJobs.map((j) => toJobItem(j, flags.data?.[j.id])),
          total: query.data.data.totalElements ?? 0,
        }
      : undefined,
  };
}
