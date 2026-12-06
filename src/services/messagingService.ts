import { apiClient } from "@/services/apiClient";
import type {
  ApplicationMessageDTO,
  MessageThreadDTO,
} from "@/types/messaging";

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export const messagingService = {
  async getThread(applicationId: number): Promise<MessageThreadDTO> {
    const res = await apiClient.get<ApiEnvelope<MessageThreadDTO>>(
      `/applications/${applicationId}/messages`,
    );
    return res.data.data;
  },

  async sendMessage(
    applicationId: number,
    body: string,
  ): Promise<ApplicationMessageDTO> {
    const res = await apiClient.post<ApiEnvelope<ApplicationMessageDTO>>(
      `/applications/${applicationId}/messages`,
      { body },
    );
    return res.data.data;
  },
};
