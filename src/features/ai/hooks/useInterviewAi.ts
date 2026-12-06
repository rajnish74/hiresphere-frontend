import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getErrorMessage } from "@/lib/errors";
import type {
  InterviewKitResponse,
  InterviewPrepResponse,
} from "@/types/interviewAi";
import { interviewAiService } from "@/types/interviewAiService";

export function useRecruiterInterviewKit() {
  const queryClient = useQueryClient();
  return useMutation<InterviewKitResponse, Error, number>({
    mutationFn: (applicationId: number) =>
      interviewAiService.generateRecruiterKit(applicationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai", "quota"] });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Could not generate interview kit."));
    },
  });
}

export function useCandidateInterviewPrep() {
  const queryClient = useQueryClient();
  return useMutation<InterviewPrepResponse, Error, number>({
    mutationFn: (applicationId: number) =>
      interviewAiService.generateCandidatePrep(applicationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai", "quota"] });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Could not generate interview prep."));
    },
  });
}
