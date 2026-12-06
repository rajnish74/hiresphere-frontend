import { apiClient } from "./apiClient";

export const candidateService = {
  // GET /api/v1/candidates/me/dashboard
  getDashboard: async () => {
    const res = await apiClient.get("/candidates/me/dashboard");
    return res.data;
  },

  // GET /api/v1/candidates/me/applications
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

  // GET /api/v1/candidates/me/applications/counts
  getApplicationCounts: async () => {
    const res = await apiClient.get("/candidates/me/applications/counts");
    return res.data;
  },

  // GET /api/v1/candidates/me/applications/{id}
  getApplicationDetail: async (id: number) => {
    const res = await apiClient.get(`/candidates/me/applications/${id}`);
    return res.data;
  },

  // POST /api/v1/candidates/me/applications/{id}/withdraw
  withdrawApplication: async (id: number) => {
    const res = await apiClient.post(
      `/candidates/me/applications/${id}/withdraw`,
    );
    return res.data;
  },

  // GET /api/v1/candidates/me/apply-prefill
  getApplyPrefill: async () => {
    const res = await apiClient.get("/candidates/me/apply-prefill");
    return res.data;
  },

  // POST /api/v1/jobs/{jobId}/applications
  applyToJob: async (jobId: number | string, data: any) => {
    const res = await apiClient.post(`/jobs/${jobId}/applications`, data);
    return res.data;
  },

  // GET /api/v1/candidates/me
  getProfile: async () => {
    const res = await apiClient.get("/candidates/me");
    return res.data;
  },

  // PUT /api/v1/candidates/me
  updateProfile: async (data: any) => {
    const res = await apiClient.put("/candidates/me", data);
    return res.data;
  },

  // PUT /api/v1/users/me (Updates fullName & phone in user table)
  updateUserAccount: async (data: { fullName: string; phone?: string }) => {
    const res = await apiClient.put("/users/me", data);
    return res.data;
  },

  // GET /api/v1/users/me/notification-preferences
  getNotificationPreferences: async () => {
    const res = await apiClient.get("/users/me/notification-preferences");
    return res.data;
  },

  // PUT /api/v1/users/me/notification-preferences
  updateNotificationPreferences: async (
    categories: Record<string, boolean>,
  ) => {
    const res = await apiClient.put("/users/me/notification-preferences", {
      categories,
    });
    return res.data;
  },

  // PUT /api/v1/candidates/me/skills
  updateSkills: async (skills: string[]) => {
    const res = await apiClient.put("/candidates/me/skills", { skills });
    return res.data;
  },

  // POST /api/v1/candidates/me/resume (Multipart PDF)
  uploadResume: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await apiClient.post("/candidates/me/resume", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },

  // GET /api/v1/candidates/me/resume (Actual PDF Binary Resource as Blob)
  downloadResumeBlob: async (): Promise<Blob> => {
    const res = await apiClient.get("/candidates/me/resume", {
      responseType: "blob",
    });
    return res.data;
  },

  // DELETE /api/v1/candidates/me/resume
  deleteResume: async () => {
    const res = await apiClient.delete("/candidates/me/resume");
    return res.data;
  },

  // ----- Experience -----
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

  // ----- Education -----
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

  // ----- Projects -----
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

  // GET /api/v1/candidates/me/job-flags?jobIds=101,102
  getJobFlags: async (jobIds: (number | string)[]) => {
    if (!jobIds || jobIds.length === 0) return { data: {} };
    const res = await apiClient.get("/candidates/me/job-flags", {
      params: { jobIds: jobIds.join(",") },
    });
    return res.data; // Record<number, { saved: boolean; applicationStatus: string | null; matchPercent: number | null }>
  },

  // GET /api/v1/candidates/me/profile-views
  getProfileViews: async () => {
    const res = await apiClient.get("/candidates/me/profile-views");
    return res.data; // ApiResponse<{ days: number; companiesCount: number; viewers: Array<{ companyId: number; companyName: string; lastViewedOn: string }> }>
  },
};
