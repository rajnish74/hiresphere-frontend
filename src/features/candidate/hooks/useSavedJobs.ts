import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { jobService } from "@/services/jobService";
import { candidateService } from "@/services/candidateService";
import { getErrorMessage } from "@/lib/errors";
import { formatExperience, formatSalary, humanizeEnum } from "@/lib/format";
import type { ApiResponse, PageResponse } from "@/types/api";
import type { JobFlags, SalaryPeriod } from "@/types/job";

/** Mirrors SavedJobResponse.java. For a job that is no longer live the backend
 *  sends only title and company (everything else is null, available = false). */
interface SavedJobDTO {
  jobId: number;
  title: string;
  companyName: string;
  location: string | null;
  jobType: string | null;
  workMode: string | null;
  minExperienceYears: number | null;
  maxExperienceYears: number | null;
  salaryMin: number | null;
  salaryMax: number | null;
  currency: string | null;
  available: boolean;
  savedAt: string;
  salaryPeriod: SalaryPeriod | null;
}

export interface SavedJobItem {
  jobId: number;
  title: string;
  company: string;
  open: boolean;
  location: string | null;
  jobType: string | null;
  workMode: string | null;
  experience: string | null;
  salary: string | null;
  savedAt: string;
  applicationStatus: string | null;
  matchPercent: number | null;
}

// Saved lists are small; load them all once so search and filters see every job
// (filtering one page of a paged list would silently hide results).
const MAX_SAVED = 100;
const KEY = ["candidate", "saved-jobs"] as const;

type Cache = ApiResponse<PageResponse<SavedJobDTO>> | undefined;

export function useSavedJobs() {
  const list = useQuery({
    queryKey: KEY,
    queryFn: () =>
      jobService.getSavedJobs(0, MAX_SAVED) as Promise<
        ApiResponse<PageResponse<SavedJobDTO>>
      >,
    select: (res) => res.data,
  });

  const openIds = (list.data?.content ?? [])
    .filter((j) => j.available)
    .map((j) => j.jobId);

  // Which saved jobs the candidate already applied to.
  const flags = useQuery({
    queryKey: ["candidate", "saved-jobs-flags", openIds],
    queryFn: () => candidateService.getJobFlags(openIds),
    enabled: openIds.length > 0,
    select: (res) => res.data as Record<number, JobFlags>,
  });

  const items: SavedJobItem[] = (list.data?.content ?? []).map((j) => ({
    jobId: j.jobId,
    title: j.title,
    company: j.companyName,
    open: j.available,
    location: j.available ? j.location : null,
    jobType: j.available && j.jobType ? humanizeEnum(j.jobType) : null,
    workMode: j.available && j.workMode ? humanizeEnum(j.workMode) : null,
    experience: j.available
      ? formatExperience(j.minExperienceYears, j.maxExperienceYears)
      : null,
    salary: j.available
      ? formatSalary(j.salaryMin, j.salaryMax, j.salaryPeriod ?? "YEAR")
      : null,
    savedAt: j.savedAt,
    applicationStatus: flags.data?.[j.jobId]?.applicationStatus ?? null,
    matchPercent: flags.data?.[j.jobId]?.matchPercent ?? null,
  }));

  return {
    items,
    total: list.data?.totalElements ?? 0,
    isLoading: list.isLoading,
    isError: list.isError,
    error: list.error,
    refetch: list.refetch,
  };
}

export function useRemoveSavedJob() {
  const qc = useQueryClient();

  const restore = (jobId: number) =>
    jobService
      .saveJob(jobId)
      .then(() => {
        qc.invalidateQueries({ queryKey: ["candidate"] });
        qc.invalidateQueries({ queryKey: ["jobs", "flags"] });
      })
      .catch((err) =>
        toast.error("Could not undo", { description: getErrorMessage(err) }),
      );

  return useMutation({
    mutationFn: ({ jobId }: { jobId: number; title: string }) =>
      jobService.removeSavedJob(jobId),
    // Optimistic: the card disappears immediately and comes back if the call fails.
    onMutate: async ({ jobId }) => {
      await qc.cancelQueries({ queryKey: KEY });
      const previous = qc.getQueryData<Cache>(KEY);
      qc.setQueryData<Cache>(KEY, (old) =>
        old
          ? {
              ...old,
              data: {
                ...old.data,
                content: old.data.content.filter((j) => j.jobId !== jobId),
                totalElements: Math.max(0, old.data.totalElements - 1),
              },
            }
          : old,
      );
      return { previous };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(KEY, ctx.previous);
      toast.error("Could not remove the job", {
        description: getErrorMessage(err),
      });
    },
    onSuccess: (_res, { jobId, title }) =>
      toast("Removed from saved jobs", {
        description: title,
        action: { label: "Undo", onClick: () => void restore(jobId) },
      }),
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["candidate"] });
      qc.invalidateQueries({ queryKey: ["jobs", "flags"] });
    },
  });
}
