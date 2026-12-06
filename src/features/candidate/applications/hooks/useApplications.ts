import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { candidateService } from "@/services/candidateService";
import { queryKeys } from "@/lib/queryKeys";
import { getErrorMessage } from "@/lib/errors";
import type { ApiResponse, PageResponse } from "@/types/api";
import type {
  ApplicationCountsDTO,
  ApplicationDetailDTO,
  ApplicationSummaryDTO,
  StatusFilter,
} from "../types";

export const PAGE_SIZE = 10;

// All keys start with ["candidate"], so the apply flow and withdraw invalidate
// the dashboard and this page together.
const keys = {
  list: (p: object) => ["candidate", "applications", "list", p] as const,
  counts: ["candidate", "applications", "counts"] as const,
  detail: (id: number) => ["candidate", "applications", "detail", id] as const,
};

export function useMyApplications(params: {
  status: StatusFilter;
  q: string;
  page: number;
}) {
  const apiParams = {
    status: params.status === "ALL" ? undefined : params.status,
    q: params.q || undefined,
    page: params.page,
  };
  return useQuery({
    queryKey: keys.list(apiParams),
    queryFn: () =>
      candidateService.getMyApplications(
        apiParams.status,
        apiParams.q,
        apiParams.page,
        PAGE_SIZE,
      ),
    placeholderData: keepPreviousData,
    select: (res: ApiResponse<PageResponse<ApplicationSummaryDTO>>) => res.data,
  });
}

export function useApplicationCounts() {
  return useQuery({
    queryKey: keys.counts,
    queryFn: candidateService.getApplicationCounts,
    select: (res: ApiResponse<ApplicationCountsDTO>) => res.data,
  });
}

export function useApplicationDetail(id: number | null) {
  return useQuery({
    queryKey: keys.detail(id ?? 0),
    queryFn: () => candidateService.getApplicationDetail(id as number),
    enabled: id !== null,
    select: (res: ApiResponse<ApplicationDetailDTO>) => res.data,
  });
}

export function useWithdrawApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => candidateService.withdrawApplication(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["candidate"] });
      qc.invalidateQueries({ queryKey: queryKeys.jobs.all }); // "Applied" badges on job cards
      toast.success("Application withdrawn", {
        description: "The employer has been told you are no longer interested.",
      });
    },
    onError: (err) =>
      toast.error("Could not withdraw", {
        description: getErrorMessage(err, "Failed to withdraw application."),
      }),
  });
}
