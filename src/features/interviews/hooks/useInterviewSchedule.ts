import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { interviewScheduleService } from "@/services/interviewScheduleService";
import { getErrorMessage } from "@/lib/errors";
import type {
  InterviewDTO,
  ProposeInterviewPayload,
} from "@/types/interviewSchedule";

const recruiterKey = (applicationId: number) =>
  ["recruiter", "interviews", applicationId] as const;

const candidateKey = (applicationId: number) =>
  ["candidate", "interviews", applicationId] as const;

export function useRecruiterInterviews(applicationId: number) {
  return useQuery<InterviewDTO[]>({
    queryKey: recruiterKey(applicationId),
    queryFn: () => interviewScheduleService.listForRecruiter(applicationId),
    enabled: applicationId > 0,
  });
}

export function useProposeInterview(applicationId: number) {
  const queryClient = useQueryClient();
  return useMutation<InterviewDTO, Error, ProposeInterviewPayload>({
    mutationFn: (payload) =>
      interviewScheduleService.propose(applicationId, payload),
    onSuccess: () => {
      toast.success("Interview slots sent to candidate");
      queryClient.invalidateQueries({ queryKey: recruiterKey(applicationId) });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Could not propose interview slots."));
    },
  });
}

export function useCancelInterview(applicationId: number) {
  const queryClient = useQueryClient();
  return useMutation<InterviewDTO, Error, number>({
    mutationFn: (interviewId) =>
      interviewScheduleService.cancelByRecruiter(interviewId),
    onSuccess: () => {
      toast.info("Interview cancelled");
      queryClient.invalidateQueries({ queryKey: recruiterKey(applicationId) });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Could not cancel interview."));
    },
  });
}

export function useCandidateInterviews(applicationId: number) {
  return useQuery<InterviewDTO[]>({
    queryKey: candidateKey(applicationId),
    queryFn: () => interviewScheduleService.listForCandidate(applicationId),
    enabled: applicationId > 0,
  });
}

export function useConfirmInterviewSlot(applicationId: number) {
  const queryClient = useQueryClient();
  return useMutation<
    InterviewDTO,
    Error,
    { interviewId: number; slotId: number }
  >({
    mutationFn: ({ interviewId, slotId }) =>
      interviewScheduleService.confirmSlot(interviewId, slotId),
    onSuccess: () => {
      toast.success("Interview slot confirmed!");
      queryClient.invalidateQueries({ queryKey: candidateKey(applicationId) });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Could not confirm interview slot."));
    },
  });
}

export function useAllRecruiterInterviews(enabled = true) {
  return useQuery<InterviewDTO[]>({
    queryKey: ["recruiter", "interviews", "all"],
    queryFn: () => interviewScheduleService.listAllForRecruiter(),
    enabled,
  });
}

export function useAllCandidateInterviews(enabled = true) {
  return useQuery<InterviewDTO[]>({
    queryKey: ["candidate", "interviews", "all"],
    queryFn: () => interviewScheduleService.listAllForCandidate(),
    enabled,
  });
}

export function useCancelAnyInterview() {
  const queryClient = useQueryClient();
  return useMutation<InterviewDTO, Error, number>({
    mutationFn: (interviewId) =>
      interviewScheduleService.cancelByRecruiter(interviewId),
    onSuccess: () => {
      toast.info("Interview cancelled");
      queryClient.invalidateQueries({ queryKey: ["recruiter", "interviews"] });
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Could not cancel interview."));
    },
  });
}
