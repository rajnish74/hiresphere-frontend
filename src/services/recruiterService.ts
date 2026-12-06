import { apiClient } from "./apiClient";
import type {
  CompanyRequest,
  JobRequest,
  StatusChangeRequest,
} from "@/features/recruiter/types";

export const recruiterService = {
  // --- 1. Company Endpoints ---
  getCompany: async () => {
    const res = await apiClient.get("/recruiter/company");
    return res.data;
  },

  createCompany: async (data: CompanyRequest) => {
    const res = await apiClient.post("/recruiter/company", data);
    return res.data;
  },

  updateCompany: async (data: CompanyRequest) => {
    const res = await apiClient.put("/recruiter/company", data);
    return res.data;
  },

  // --- 2. Jobs Endpoints ---
  createJob: async (data: JobRequest) => {
    const res = await apiClient.post("/recruiter/jobs", data);
    return res.data;
  },

  listJobs: async (status?: string, page = 0, size = 50) => {
    const res = await apiClient.get("/recruiter/jobs", {
      params: { status, page, size },
    });
    return res.data;
  },

  getJobDetail: async (id: number | string) => {
    const res = await apiClient.get(`/recruiter/jobs/${id}`);
    return res.data;
  },

  updateJob: async (id: number | string, data: JobRequest) => {
    const res = await apiClient.put(`/recruiter/jobs/${id}`, data);
    return res.data;
  },

  publishJob: async (id: number | string) => {
    const res = await apiClient.post(`/recruiter/jobs/${id}/publish`);
    return res.data;
  },

  closeJob: async (id: number | string) => {
    const res = await apiClient.post(`/recruiter/jobs/${id}/close`);
    return res.data;
  },

  deleteJob: async (id: number | string) => {
    const res = await apiClient.delete(`/recruiter/jobs/${id}`);
    return res.data;
  },

  // --- 3. Applications & ATS Pipeline ---
  getJobApplications: async (
    jobId: number | string,
    status?: string,
    page = 0,
    size = 100,
  ) => {
    const res = await apiClient.get(`/recruiter/jobs/${jobId}/applications`, {
      params: { status, page, size },
    });
    return res.data;
  },

  getApplicationSummary: async (jobId: number | string) => {
    const res = await apiClient.get(
      `/recruiter/jobs/${jobId}/applications/summary`,
    );
    return res.data;
  },

  getApplicationDetail: async (id: number | string) => {
    const res = await apiClient.get(`/recruiter/applications/${id}`);
    return res.data;
  },

  changeApplicationStatus: async (
    id: number | string,
    data: StatusChangeRequest,
  ) => {
    const res = await apiClient.patch(
      `/recruiter/applications/${id}/status`,
      data,
    );
    return res.data;
  },

  downloadCandidateResume: async (id: number | string): Promise<Blob> => {
    const res = await apiClient.get(`/recruiter/applications/${id}/resume`, {
      responseType: "blob",
    });
    return res.data;
  },

  // --- 4. Candidate Deep Profile ---
  viewCandidateProfile: async (userId: number | string) => {
    const res = await apiClient.get(`/recruiter/candidates/${userId}`);
    return res.data;
  },
};
