import { useMemo } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { jobService, type SearchJobsParams } from "@/services/jobService";
import { candidateService } from "@/services/candidateService";
import { useAuth } from "@/context/AuthContext";
import { queryKeys } from "@/lib/queryKeys";
import { toJobItem } from "../mappers";
import type { JobFlags } from "@/types/job";

/**
 * Search + live facet counts + (for candidates) saved/applied/match flags.
 * Replaces the old useEffect/useState waterfall in JobListingPage.
 */
export function useJobSearch(params: SearchJobsParams) {
  const { user } = useAuth();
  const isCandidate = user?.role === "CANDIDATE";

  const search = useQuery({
    queryKey: queryKeys.jobs.search(params),
    queryFn: () => jobService.searchJobs(params),
    placeholderData: keepPreviousData, // no flicker while paging/filtering
  });

  const jobs = search.data?.data.content;
  const ids = useMemo(() => (jobs ?? []).map((j) => j.id), [jobs]);

  const flags = useQuery({
    queryKey: queryKeys.jobs.flags(ids),
    queryFn: () => candidateService.getJobFlags(ids),
    enabled: isCandidate && ids.length > 0,
  });

  // Facets ignore sort/paging: they describe the filter space, not the page.
  const facetParams: SearchJobsParams = { ...params, sort: undefined, page: undefined, size: undefined };
  const facets = useQuery({
    queryKey: queryKeys.jobs.facets(facetParams),
    queryFn: () => jobService.getJobFacets(facetParams),
    placeholderData: keepPreviousData,
  });

  const flagMap = (flags.data?.data ?? {}) as Record<number, JobFlags>;
  const items = useMemo(
    () => (jobs ?? []).map((j) => toJobItem(j, flagMap[j.id])),
    // flagMap identity changes with flags.data only
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [jobs, flags.data],
  );

  const page = search.data?.data;
  return {
    items,
    totalElements: page?.totalElements ?? 0,
    totalPages: page?.totalPages ?? 0,
    page: page?.page ?? 0,
    facets: facets.data?.data,
    isLoading: search.isLoading,
    isFetching: search.isFetching,
    isError: search.isError,
    error: search.error,
    refetch: search.refetch,
  };
}
