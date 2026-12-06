import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { aiService } from "@/services/aiService";
import { queryKeys } from "@/lib/queryKeys";
import { toast } from "sonner";
import { candidateService } from "@/services/candidateService";
import { getErrorMessage } from "@/lib/errors";

export function useAiQuota(enabled = true) {
  return useQuery({
    queryKey: queryKeys.ai.quota,
    queryFn: aiService.getQuota,
    select: (res) => res.data,
    enabled,
    staleTime: 60_000,
    retry: false,
  });
}

export function useResumeSkillSuggestions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (consent: boolean) => {
      const res = await aiService.suggestResumeSkills(consent);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.ai.quota });
    },
  });
}

export function useJobMatch(
  jobId: number | string | undefined,
  explain: boolean,
  enabled = true,
) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: queryKeys.ai.jobMatch(jobId ?? "", explain),
    queryFn: async () => {
      const res = await aiService.getJobMatch(jobId!, explain);
      if (explain) {
        queryClient.invalidateQueries({ queryKey: queryKeys.ai.quota });
      }
      return res;
    },
    select: (res) => res.data,
    enabled: enabled && Boolean(jobId),
    staleTime: 5 * 60_000,
    retry: false,
  });
}

export function useAddMissingSkill(jobId: number | string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (skill: string) => {
      const profileRes = await candidateService.getProfile();
      const current: string[] = profileRes?.data?.skills ?? [];
      const exists = current.some(
        (s) => s.trim().toLowerCase() === skill.trim().toLowerCase(),
      );
      if (exists) return skill;

      await candidateService.updateSkills([...current, skill.trim()]);
      return skill;
    },
    onSuccess: (skill) => {
      toast.success(`Added "${skill}" to your profile`, {
        description: "Recalculating your job fit score...",
      });
      queryClient.invalidateQueries({
        queryKey: ["ai", "job-match", String(jobId)],
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.jobs.flags([Number(jobId)]),
      });
      queryClient.invalidateQueries({ queryKey: ["candidate", "skills"] });
      queryClient.invalidateQueries({
        queryKey: queryKeys.candidate.dashboard,
      });
    },
    onError: (err) => {
      toast.error("Could not add skill", {
        description: getErrorMessage(err),
      });
    },
  });
}
