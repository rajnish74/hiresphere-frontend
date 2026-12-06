import { apiClient } from "@/services/apiClient";
import type {
  InterviewKitResponse,
  InterviewPrepResponse,
} from "@/types/interviewAi";

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export const interviewAiService = {
  async generateRecruiterKit(
    applicationId: number,
  ): Promise<InterviewKitResponse> {
    const res = await apiClient.post<ApiEnvelope<InterviewKitResponse>>(
      `/recruiter/applications/${applicationId}/interview-kit`,
    );
    return res.data.data;
  },

  async generateCandidatePrep(
    applicationId: number,
  ): Promise<InterviewPrepResponse> {
    const res = await apiClient.post<ApiEnvelope<InterviewPrepResponse>>(
      `/candidates/me/applications/${applicationId}/interview-prep`,
    );
    return res.data.data;
  },
};
