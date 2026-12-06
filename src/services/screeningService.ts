import { apiClient } from "@/services/apiClient";
import type {
  SaveScreeningTestPayload,
  ScreeningAssignmentDTO,
  ScreeningQuestionDTO,
  ScreeningTestDTO,
} from "@/types/screening";

interface ApiEnvelope<T> {
  data: T;
}

export const screeningService = {
  async getJobTest(jobId: number): Promise<ScreeningTestDTO | null> {
    const res = await apiClient.get<ApiEnvelope<ScreeningTestDTO | null>>(
      `/recruiter/jobs/${jobId}/screening-test`,
    );
    return res.data.data;
  },

  async saveJobTest(
    jobId: number,
    payload: SaveScreeningTestPayload,
  ): Promise<ScreeningTestDTO> {
    const res = await apiClient.put<ApiEnvelope<ScreeningTestDTO>>(
      `/recruiter/jobs/${jobId}/screening-test`,
      payload,
    );
    return res.data.data;
  },

  async aiDraftQuestions(jobId: number): Promise<ScreeningQuestionDTO[]> {
    const res = await apiClient.post<ApiEnvelope<ScreeningQuestionDTO[]>>(
      `/recruiter/jobs/${jobId}/screening-test/ai-draft`,
    );
    return res.data.data;
  },

  async assignToApplication(
    applicationId: number,
  ): Promise<ScreeningAssignmentDTO> {
    const res = await apiClient.post<ApiEnvelope<ScreeningAssignmentDTO>>(
      `/recruiter/applications/${applicationId}/screening-assign`,
    );
    return res.data.data;
  },

  async getForRecruiter(
    applicationId: number,
  ): Promise<ScreeningAssignmentDTO | null> {
    const res = await apiClient.get<ApiEnvelope<ScreeningAssignmentDTO | null>>(
      `/recruiter/applications/${applicationId}/screening`,
    );
    return res.data.data;
  },

  async getForCandidate(
    applicationId: number,
  ): Promise<ScreeningAssignmentDTO | null> {
    const res = await apiClient.get<ApiEnvelope<ScreeningAssignmentDTO | null>>(
      `/candidates/me/applications/${applicationId}/screening`,
    );
    return res.data.data;
  },

  async submitCandidateTest(
    assignmentId: number,
    answers: Record<number, string>,
    tabSwitchCount: number,
  ): Promise<ScreeningAssignmentDTO> {
    const res = await apiClient.post<ApiEnvelope<ScreeningAssignmentDTO>>(
      `/candidates/me/screening/${assignmentId}/submit`,
      { answers, tabSwitchCount },
    );
    return res.data.data;
  },
};
