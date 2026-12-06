import { apiClient } from "@/services/apiClient";

export type HireRecommendation = "STRONG_HIRE" | "HIRE" | "LEAN_NO" | "NO_HIRE";

export interface ScorecardItem {
  id: number;
  applicationId: number;
  reviewerName: string;
  roundName: string;
  technicalRating: number;
  problemSolvingRating: number;
  communicationRating: number;
  cultureFitRating: number;
  overallScore: number;
  recommendation: HireRecommendation;
  strengths: string | null;
  concerns: string | null;
  summary: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ScorecardSummary {
  applicationId: number;
  totalRounds: number;
  averageScore: number;
  strongHireCount: number;
  hireCount: number;
  leanNoCount: number;
  noHireCount: number;
  scorecards: ScorecardItem[];
}

export interface SaveScorecardPayload {
  roundName: string;
  technicalRating: number;
  problemSolvingRating: number;
  communicationRating: number;
  cultureFitRating: number;
  recommendation: HireRecommendation;
  strengths?: string;
  concerns?: string;
  summary?: string;
}

export const scorecardService = {
  async getSummary(applicationId: number): Promise<ScorecardSummary> {
    const res = await apiClient.get(
      `/recruiter/applications/${applicationId}/scorecards`,
    );
    return (res.data?.data ?? res.data) as ScorecardSummary;
  },

  async create(
    applicationId: number,
    payload: SaveScorecardPayload,
  ): Promise<ScorecardItem> {
    const res = await apiClient.post(
      `/recruiter/applications/${applicationId}/scorecards`,
      payload,
    );
    return (res.data?.data ?? res.data) as ScorecardItem;
  },

  async update(
    scorecardId: number,
    payload: SaveScorecardPayload,
  ): Promise<ScorecardItem> {
    const res = await apiClient.put(
      `/recruiter/scorecards/${scorecardId}`,
      payload,
    );
    return (res.data?.data ?? res.data) as ScorecardItem;
  },

  async remove(scorecardId: number): Promise<void> {
    await apiClient.delete(`/recruiter/scorecards/${scorecardId}`);
  },
};
