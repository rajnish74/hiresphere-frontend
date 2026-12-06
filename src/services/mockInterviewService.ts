import { apiClient } from "@/services/apiClient";
import type {
  MockInterviewSessionDTO,
  StartMockInterviewPayload,
} from "@/types/mockInterview";

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export const mockInterviewService = {
  async start(
    payload: StartMockInterviewPayload,
  ): Promise<MockInterviewSessionDTO> {
    const res = await apiClient.post<ApiEnvelope<MockInterviewSessionDTO>>(
      "/candidates/me/mock-interviews/start",
      payload,
    );
    return res.data.data;
  },

  async submitAnswer(
    sessionId: number,
    turnNumber: number,
    answer: string,
  ): Promise<MockInterviewSessionDTO> {
    const res = await apiClient.post<ApiEnvelope<MockInterviewSessionDTO>>(
      `/candidates/me/mock-interviews/${sessionId}/turns/${turnNumber}/answer`,
      { answer },
    );
    return res.data.data;
  },

  async listMine(): Promise<MockInterviewSessionDTO[]> {
    const res = await apiClient.get<ApiEnvelope<MockInterviewSessionDTO[]>>(
      "/candidates/me/mock-interviews",
    );
    return res.data.data;
  },
};
