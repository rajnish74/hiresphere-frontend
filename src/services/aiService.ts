import { apiClient } from "./apiClient";
import type { ApiResponse } from "@/types/api";
import type {
  AiQuota,
  JobMatchResponse,
  ResumeSkillSuggestions,
} from "@/types/ai";

export const aiService = {
  // GET /api/v1/ai/quota
  getQuota: async () => {
    const res = await apiClient.get<ApiResponse<AiQuota>>("/ai/quota");
    return res.data;
  },

  // POST /api/v1/candidates/me/ai/resume-skills
  suggestResumeSkills: async (consent: boolean) => {
    const res = await apiClient.post<ApiResponse<ResumeSkillSuggestions>>(
      "/candidates/me/ai/resume-skills",
      { consent },
    );
    return res.data;
  },

  // GET /api/v1/candidates/me/job-matches/{jobId}?explain=false|true
  getJobMatch: async (jobId: number | string, explain = false) => {
    const res = await apiClient.get<ApiResponse<JobMatchResponse>>(
      `/candidates/me/job-matches/${jobId}`,
      { params: { explain } },
    );
    return res.data;
  },
};
