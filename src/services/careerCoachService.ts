import { apiClient } from "./apiClient";

export interface CoachMessage {
  id: number;
  role: "USER" | "ASSISTANT";
  content: string;
  createdAt: string;
}

export interface CoachTurnResponse {
  userMessage: CoachMessage;
  assistantMessage: CoachMessage;
}

export const careerCoachService = {
  getHistory: async (): Promise<CoachMessage[]> => {
    const res = await apiClient.get("/candidates/me/ai/coach/messages");
    const data = res.data?.data ?? res.data;
    return Array.isArray(data) ? data : [];
  },

  sendMessage: async (message: string): Promise<CoachTurnResponse> => {
    const res = await apiClient.post("/candidates/me/ai/coach/messages", {
      message,
    });
    return res.data?.data ?? res.data;
  },

  clearHistory: async (): Promise<void> => {
    await apiClient.delete("/candidates/me/ai/coach/messages");
  },
};
