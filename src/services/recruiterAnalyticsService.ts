import { apiClient } from "@/services/apiClient";
import type { RecruiterAnalyticsResponse } from "@/types/recruiterAnalytics";

interface ApiEnvelope<T> {
  data: T;
}

export const recruiterAnalyticsService = {
  async getOverview(days = 14): Promise<RecruiterAnalyticsResponse> {
    const res = await apiClient.get<ApiEnvelope<RecruiterAnalyticsResponse>>(
      "/recruiter/analytics",
      { params: { days } },
    );
    return res.data.data;
  },
};
