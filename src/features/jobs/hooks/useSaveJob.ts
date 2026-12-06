import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { jobService } from "@/services/jobService";
import { getErrorMessage } from "@/lib/errors";
import type { ApiResponse } from "@/types/api";
import type { JobFlags } from "@/types/job";

type FlagsCache = ApiResponse<Record<number, JobFlags>> | undefined;

/** Optimistic bookmark toggle that patches every cached flags query. */
export function useSaveJob() {
  const qc = useQueryClient();

  const patchCache = (jobId: number, saved: boolean) =>
    qc.setQueriesData<FlagsCache>({ queryKey: ["jobs", "flags"] }, (old) => {
      if (!old?.data?.[jobId]) return old;
      return {
        ...old,
        data: { ...old.data, [jobId]: { ...old.data[jobId], saved } },
      };
    });

  return useMutation({
    mutationFn: ({ jobId, save }: { jobId: number; save: boolean }) =>
      save ? jobService.saveJob(jobId) : jobService.removeSavedJob(jobId),
    onMutate: ({ jobId, save }) => patchCache(jobId, save),
    onSuccess: (_d, { save }) =>
      save ? toast.success("Job saved") : toast.info("Removed from saved jobs"),
    onError: (err, { jobId, save }) => {
      patchCache(jobId, !save); // roll back
      toast.error("Could not update saved jobs", { description: getErrorMessage(err) });
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["candidate"] }),
  });
}
