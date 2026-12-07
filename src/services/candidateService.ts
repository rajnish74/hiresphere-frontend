import { apiClient } from "./apiClient";

export interface SuggestedResumeSkill {
  name: string;
  onProfile: boolean;
}

export interface ResumeSkillSuggestionsResponse {
  resumeName: string;
  skills: SuggestedResumeSkill[];
  source: string;
  degraded: boolean;
  degradedReason?: string | null;
  cached: boolean;
  partial: boolean;
  pagesRead: number;
  totalPages: number;
  contactDetailsRemoved: number;
}

export const candidateService = {
  getDashboard: async () => {
    const res = await apiClient.get("/candidates/me/dashboard");
    return res.data;
  },

  getMyApplications: async (
    status?: string,
    q?: string,
    page = 0,
    size = 20,
  ) => {
    const res = await apiClient.get("/candidates/me/applications", {
      params: { status, q, page, size },
    });
    return res.data;
  },

  getApplicationCounts: async () => {
    const res = await apiClient.get("/candidates/me/applications/counts");
    return res.data;
  },

  getApplicationDetail: async (id: number) => {
    const res = await apiClient.get(`/candidates/me/applications/${id}`);
    return res.data;
  },

  withdrawApplication: async (id: number) => {
    const res = await apiClient.post(
      `/candidates/me/applications/${id}/withdraw`,
    );
    return res.data;
  },

  getApplyPrefill: async () => {
    const res = await apiClient.get("/candidates/me/apply-prefill");
    return res.data;
  },

  applyToJob: async (jobId: number | string, data: any) => {
    const res = await apiClient.post(`/jobs/${jobId}/applications`, data);
    return res.data;
  },

  getProfile: async () => {
    const res = await apiClient.get("/candidates/me");
    return res.data;
  },

  updateProfile: async (data: any) => {
    const res = await apiClient.put("/candidates/me", data);
    return res.data;
  },

  updateUserAccount: async (data: { fullName: string; phone?: string }) => {
    const res = await apiClient.put("/users/me", data);
    return res.data;
  },

  getNotificationPreferences: async () => {
    const res = await apiClient.get("/users/me/notification-preferences");
    return res.data;
  },

  updateNotificationPreferences: async (
    categories: Record<string, boolean>,
  ) => {
    const res = await apiClient.put("/users/me/notification-preferences", {
      categories,
    });
    return res.data;
  },

  updateSkills: async (skills: string[]) => {
    const res = await apiClient.put("/candidates/me/skills", { skills });
    return res.data;
  },

  // POST /api/v1/candidates/me/ai/resume-skills (requires consent: true)
  extractResumeSkills: async (): Promise<ResumeSkillSuggestionsResponse> => {
    const res = await apiClient.post("/candidates/me/ai/resume-skills", {
      consent: true,
    });
    return res.data?.data ?? res.data;
  },

  uploadResume: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await apiClient.post("/candidates/me/resume", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },

  downloadResumeBlob: async (): Promise<Blob> => {
    const res = await apiClient.get("/candidates/me/resume", {
      responseType: "blob",
    });
    return res.data;
  },

  deleteResume: async () => {
    const res = await apiClient.delete("/candidates/me/resume");
    return res.data;
  },

  addExperience: async (data: {
    company: string;
    title: string;
    location?: string;
    startDate: string;
    endDate?: string;
    description?: string;
  }) => {
    const res = await apiClient.post("/candidates/me/experience", data);
    return res.data;
  },

  deleteExperience: async (id: number) => {
    const res = await apiClient.delete(`/candidates/me/experience/${id}`);
    return res.data;
  },

  addEducation: async (data: {
    institution: string;
    degree: string;
    fieldOfStudy?: string;
    startYear: number;
    endYear?: number;
    grade?: string;
  }) => {
    const res = await apiClient.post("/candidates/me/education", data);
    return res.data;
  },

  deleteEducation: async (id: number) => {
    const res = await apiClient.delete(`/candidates/me/education/${id}`);
    return res.data;
  },

  addProject: async (data: {
    title: string;
    description?: string;
    techStack?: string;
    projectUrl?: string;
    repoUrl?: string;
  }) => {
    const res = await apiClient.post("/candidates/me/projects", data);
    return res.data;
  },

  deleteProject: async (id: number) => {
    const res = await apiClient.delete(`/candidates/me/projects/${id}`);
    return res.data;
  },

  getJobFlags: async (jobIds: (number | string)[]) => {
    if (!jobIds || jobIds.length === 0) return { data: {} };
    const res = await apiClient.get("/candidates/me/job-flags", {
      params: { jobIds: jobIds.join(",") },
    });
    return res.data;
  },

  getProfileViews: async () => {
    const res = await apiClient.get("/candidates/me/profile-views");
    return res.data;
  },
};
