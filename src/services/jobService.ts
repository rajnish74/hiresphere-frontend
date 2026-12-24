import { apiClient } from "./apiClient";
import type { ApiResponse, PageResponse } from "@/types/api";
import type { JobFacets, JobSortOption, PublicJobSummary } from "@/types/job";

export type JobReportReason =
  | "SCAM"
  | "MISLEADING"
  | "DISCRIMINATORY"
  | "SPAM_OR_DUPLICATE"
  | "OTHER";

export interface SearchJobsParams {
  q?: string;
  location?: string;
  jobType?: string[];
  workMode?: string[];
  experience?: number;
  minExperience?: number;
  maxExperience?: number;
  minSalary?: number;
  skills?: string[];
  postedWithinDays?: number;
  companyId?: number;
  sort?: JobSortOption;
  page?: number;
  size?: number;
}

export const jobService = {
  // GET /api/v1/jobs
  searchJobs: async (params?: SearchJobsParams) => {
    const res = await apiClient.get<
      ApiResponse<PageResponse<PublicJobSummary>>
    >("/jobs", { params });
    return res.data;
  },

  // GET /api/v1/jobs/facets (live filter counts)
  getJobFacets: async (params?: SearchJobsParams) => {
    const res = await apiClient.get<ApiResponse<JobFacets>>("/jobs/facets", {
      params,
    });
    return res.data;
  },

  // GET /api/v1/jobs/{id}
  getJobDetail: async (id: number | string) => {
    const res = await apiClient.get(`/jobs/${id}`);
    return res.data;
  },

  // POST /api/v1/jobs/{jobId}/reports
  reportJob: async (
    jobId: number | string,
    payload: { reason: JobReportReason; details?: string },
  ) => {
    const res = await apiClient.post(`/jobs/${jobId}/reports`, payload);
    return res.data;
  },

  // PUT /api/v1/candidates/me/saved-jobs/{jobId}
  saveJob: async (jobId: number) => {
    const res = await apiClient.put(`/candidates/me/saved-jobs/${jobId}`);
    return res.data;
  },

  // DELETE /api/v1/candidates/me/saved-jobs/{jobId}
  removeSavedJob: async (jobId: number) => {
    const res = await apiClient.delete(`/candidates/me/saved-jobs/${jobId}`);
    return res.data;
  },

  // GET /api/v1/candidates/me/saved-jobs
  getSavedJobs: async (page = 0, size = 20) => {
    const res = await apiClient.get("/candidates/me/saved-jobs", {
      params: { page, size },
    });
    return res.data;
  },

  // GET /api/v1/candidates/me/saved-jobs/ids
  getSavedJobIds: async () => {
    const res = await apiClient.get("/candidates/me/saved-jobs/ids");
    return res.data;
  },
};
