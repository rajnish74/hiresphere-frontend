import { apiClient } from "@/services/apiClient";
import type { AssessmentDTO, VerifiedSkillBadgeDTO } from "@/types/assessment";

interface ApiEnvelope<T> {
  data: T;
}

export const assessmentService = {
  async start(topic: string, difficulty: string): Promise<AssessmentDTO> {
    const res = await apiClient.post<ApiEnvelope<AssessmentDTO>>(
      "/candidates/me/assessments/start",
      { topic, difficulty },
    );
    return res.data.data;
  },

  async submit(
    assessmentId: number,
    answers: Record<number, string>,
  ): Promise<AssessmentDTO> {
    const res = await apiClient.post<ApiEnvelope<AssessmentDTO>>(
      `/candidates/me/assessments/${assessmentId}/submit`,
      { answers },
    );
    return res.data.data;
  },

  async listMine(): Promise<AssessmentDTO[]> {
    const res = await apiClient.get<ApiEnvelope<AssessmentDTO[]>>(
      "/candidates/me/assessments",
    );
    return res.data.data;
  },

  async getVerifiedBadges(
    candidateUserId: number,
  ): Promise<VerifiedSkillBadgeDTO[]> {
    const res = await apiClient.get<ApiEnvelope<VerifiedSkillBadgeDTO[]>>(
      `/candidates/${candidateUserId}/verified-badges`,
    );
    return res.data.data;
  },
};
