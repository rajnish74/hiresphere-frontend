import { apiClient } from "@/services/apiClient";

export interface RecommendedJobDto {
  jobId: number;
  title: string;
  companyName: string;
  location: string | null;
  workMode: string;
  salaryMin: number | null;
  salaryMax: number | null;
  hybridScore: number;
  skillGraphScore: number;
  scoreLift: number;
  reasons: string[];
}

export interface RecommendationFeedResponse {
  cacheStatus: "REDIS_HIT" | "COMPUTED" | string;
  computeTimeMs: number;
  candidatesEvaluatedJobs: number;
  recommendations: RecommendedJobDto[];
}

export const recommendationService = {
  async getFeed(refresh = false): Promise<RecommendationFeedResponse> {
    const res = await apiClient.get<{ data: RecommendationFeedResponse }>(
      "/candidates/me/recommendations",
      { params: { refresh } },
    );
    return res.data.data;
  },
};
