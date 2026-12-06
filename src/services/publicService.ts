import { apiClient } from "./apiClient";
import type { ApiResponse } from "@/types/api";

/** Mirrors com.hiresphere.publicapi.dto.PublicStats */
export interface PublicStats {
  activeJobs: number;
  verifiedCompanies: number;
  registeredCandidates: number;
  hires: number;
}

/** Mirrors com.hiresphere.job.dto.TopCompany */
export interface TopCompany {
  id: number;
  name: string;
  openJobs: number;
}

export interface PublicCompanyProfile {
  id: number;
  name: string;
  website?: string;
  industry?: string;
  description?: string;
  location?: string;
  openJobs: number;
}

export const publicService = {
  // GET /api/v1/public/stats
  getStats: async () => {
    const res = await apiClient.get<ApiResponse<PublicStats>>("/public/stats");
    return res.data;
  },

  // GET /api/v1/public/top-companies
  getTopCompanies: async (limit = 20) => {
    const res = await apiClient.get<ApiResponse<TopCompany[]>>(
      "/public/top-companies",
      { params: { limit } },
    );
    return res.data;
  },

  // GET /api/v1/public/companies/{id}
  getCompanyProfile: async (id: number | string) => {
    const res = await apiClient.get<ApiResponse<PublicCompanyProfile>>(
      `/public/companies/${id}`,
    );
    return res.data;
  },

  // GET /api/v1/public/popular-skills
  getPopularSkills: async (limit = 10) => {
    const res = await apiClient.get("/public/popular-skills", {
      params: { limit },
    });
    return res.data;
  },
};
