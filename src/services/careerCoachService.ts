import { API_BASE_URL, apiClient } from "./apiClient";
import { tokenStorage } from "@/lib/storage";

export interface CoachMessage {
  id: number;
  role: "USER" | "ASSISTANT";
  content: string;
  createdAt: string;
}

export const careerCoachService = {
  getHistory: async (): Promise<CoachMessage[]> => {
    const res = await apiClient.get("/candidates/me/ai/coach/messages");
    const data = res.data?.data ?? res.data;
    return Array.isArray(data) ? data : [];
  },

  streamMessage: async (
    message: string,
    onChunk: (text: string) => void,
  ): Promise<void> => {
    const token = tokenStorage.getAccessToken();
    const res = await fetch(
      `${API_BASE_URL}/candidates/me/ai/coach/messages/stream`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ message }),
      },
    );

    if (!res.ok || !res.body) {
      throw new Error(
        res.status === 429
          ? "Rate limit exceeded. Wait a moment."
          : "Stream failed",
      );
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split("\n\n");
      buffer = events.pop() ?? "";

      for (const evt of events) {
        const dataLine = evt.split("\n").find((l) => l.startsWith("data:"));
        if (!dataLine) continue;
        try {
          const parsed = JSON.parse(dataLine.slice(5).trim());
          if (typeof parsed.text === "string") onChunk(parsed.text);
          if (typeof parsed.message === "string")
            throw new Error(parsed.message);
        } catch (e) {
          if (
            e instanceof Error &&
            e.message !== "Unexpected end of JSON input"
          ) {
            throw e;
          }
        }
      }
    }
  },

  clearHistory: async (): Promise<void> => {
    await apiClient.delete("/candidates/me/ai/coach/messages");
  },
};
