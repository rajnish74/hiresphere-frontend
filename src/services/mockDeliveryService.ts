import { apiClient } from "@/services/apiClient";

export interface FillerCountDto {
  phrase: string;
  count: number;
}

export interface TurnDeliveryDto {
  turnNumber: number;
  topic: string;
  wordCount: number;
  fillerCount: number;
  hedgeCount: number;
  pacingLabel: "TOO_BRIEF" | "OPTIMAL" | "RAMBLING" | string;
}

export interface MockDeliveryAnalyticsDto {
  sessionId: number;
  confidenceScore: number;
  answeredTurns: number;
  totalWords: number;
  avgWordsPerAnswer: number;
  estimatedSpeakingSeconds: number;
  concisenessVerdict: "TOO_BRIEF" | "OPTIMAL" | "RAMBLING" | "NO_DATA" | string;
  fillerWordCount: number;
  fillerRatePct: number;
  hedgePhraseCount: number;
  actionVerbCount: number;
  metricMentionCount: number;
  topFillers: FillerCountDto[];
  turnBreakdown: TurnDeliveryDto[];
  coachingTips: string[];
}

export const mockDeliveryService = {
  async getAnalytics(sessionId: number): Promise<MockDeliveryAnalyticsDto> {
    const res = await apiClient.get<{ data: MockDeliveryAnalyticsDto }>(
      `/candidates/me/mock-interviews/${sessionId}/delivery-analytics`,
    );
    return res.data.data;
  },
};
