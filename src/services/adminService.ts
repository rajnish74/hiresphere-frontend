import { apiClient } from "./apiClient";
import type { ApiResponse, PageResponse } from "@/types/api";
import type {
  AdminAiHealth,
  AdminAiMetrics,
  AdminAiPing,
  AdminAiSkillsPreview,
  AdminAiStatus,
  AdminAiUsageReport,
  AdminApplication,
  AdminApplicationStatus,
  AdminCompany,
  AdminCompanyStatus,
  AdminEmailStatus,
  AdminJob,
  AdminJobReport,
  AdminJobStatus,
  AdminReportStatus,
  AdminUser,
  AdminUserRole,
  AuditAction,
  AuditLogItem,
  AuditTargetType,
  EmailLogItem,
  PlatformStats,
  PlatformTrends,
} from "@/types/admin";

export const adminService = {
  // Stats
  getStats: async () => {
    const res = await apiClient.get<ApiResponse<PlatformStats>>("/admin/stats");
    return res.data;
  },
  getTrends: async (days = 14) => {
    const res = await apiClient.get<ApiResponse<PlatformTrends>>(
      "/admin/stats/trends",
      { params: { days } },
    );
    return res.data;
  },

  // Companies
  listCompanies: async (status: AdminCompanyStatus, page = 0, size = 20) => {
    const res = await apiClient.get<ApiResponse<PageResponse<AdminCompany>>>(
      "/admin/companies",
      { params: { status, page, size } },
    );
    return res.data;
  },
  approveCompany: async (id: number) => {
    const res = await apiClient.post<ApiResponse<unknown>>(
      `/admin/companies/${id}/approve`,
    );
    return res.data;
  },
  rejectCompany: async (id: number, reason: string) => {
    const res = await apiClient.post<ApiResponse<unknown>>(
      `/admin/companies/${id}/reject`,
      { reason },
    );
    return res.data;
  },
  suspendCompany: async (id: number, reason: string) => {
    const res = await apiClient.post<ApiResponse<unknown>>(
      `/admin/companies/${id}/suspend`,
      { reason },
    );
    return res.data;
  },

  // Users & Security
  listUsers: async (params: {
    q?: string;
    role?: AdminUserRole;
    enabled?: boolean;
    page?: number;
    size?: number;
  }) => {
    const res = await apiClient.get<ApiResponse<PageResponse<AdminUser>>>(
      "/admin/users",
      { params },
    );
    return res.data;
  },
  blockUser: async (id: number, reason: string) => {
    const res = await apiClient.post<ApiResponse<AdminUser>>(
      `/admin/users/${id}/block`,
      { reason },
    );
    return res.data;
  },
  unblockUser: async (id: number) => {
    const res = await apiClient.post<ApiResponse<AdminUser>>(
      `/admin/users/${id}/unblock`,
    );
    return res.data;
  },
  forceLogoutUser: async (id: number) => {
    const res = await apiClient.post<ApiResponse<unknown>>(
      `/admin/security/users/${id}/force-logout`,
    );
    return res.data;
  },

  // Job Moderation
  listJobs: async (params: {
    hidden?: boolean;
    status?: AdminJobStatus;
    page?: number;
    size?: number;
  }) => {
    const res = await apiClient.get<ApiResponse<PageResponse<AdminJob>>>(
      "/admin/jobs",
      { params },
    );
    return res.data;
  },
  hideJob: async (id: number, reason: string) => {
    const res = await apiClient.post<ApiResponse<AdminJob>>(
      `/admin/jobs/${id}/hide`,
      { reason },
    );
    return res.data;
  },
  unhideJob: async (id: number) => {
    const res = await apiClient.post<ApiResponse<AdminJob>>(
      `/admin/jobs/${id}/unhide`,
    );
    return res.data;
  },

  // Job Reports
  listJobReports: async (status: AdminReportStatus, page = 0, size = 20) => {
    const res = await apiClient.get<ApiResponse<PageResponse<AdminJobReport>>>(
      "/admin/job-reports",
      { params: { status, page, size } },
    );
    return res.data;
  },
  resolveJobReport: async (id: number, note: string, hideJob: boolean) => {
    const res = await apiClient.post<ApiResponse<unknown>>(
      `/admin/job-reports/${id}/resolve`,
      { note, hideJob },
    );
    return res.data;
  },
  dismissJobReport: async (id: number, reason: string) => {
    const res = await apiClient.post<ApiResponse<unknown>>(
      `/admin/job-reports/${id}/dismiss`,
      { reason },
    );
    return res.data;
  },

  // Applications & Hires Ledger
  listApplications: async (params: {
    status?: AdminApplicationStatus;
    companyId?: number;
    q?: string;
    page?: number;
    size?: number;
  }) => {
    const res = await apiClient.get<
      ApiResponse<PageResponse<AdminApplication>>
    >("/admin/applications", { params });
    return res.data;
  },

  // Audit & Email Logs
  listAuditLogs: async (params: {
    action?: AuditAction;
    targetType?: AuditTargetType;
    page?: number;
    size?: number;
  }) => {
    const res = await apiClient.get<ApiResponse<PageResponse<AuditLogItem>>>(
      "/admin/audit-logs",
      { params },
    );
    return res.data;
  },
  listEmailLogs: async (params: {
    status?: AdminEmailStatus;
    page?: number;
    size?: number;
  }) => {
    const res = await apiClient.get<ApiResponse<PageResponse<EmailLogItem>>>(
      "/admin/email-logs",
      { params },
    );
    return res.data;
  },

  // AI Operations
  getAiStatus: async () => {
    const res =
      await apiClient.get<ApiResponse<AdminAiStatus>>("/admin/ai/status");
    return res.data;
  },
  getAiHealth: async () => {
    const res =
      await apiClient.get<ApiResponse<AdminAiHealth>>("/admin/ai/health");
    return res.data;
  },
  getAiUsage: async (days = 7) => {
    const res = await apiClient.get<ApiResponse<AdminAiUsageReport>>(
      "/admin/ai/usage",
      { params: { days } },
    );
    return res.data;
  },
  getAiMetrics: async () => {
    const res =
      await apiClient.get<ApiResponse<AdminAiMetrics>>("/admin/ai/metrics");
    return res.data;
  },
  pingAi: async () => {
    const res =
      await apiClient.post<ApiResponse<AdminAiPing>>("/admin/ai/ping");
    return res.data;
  },
  previewAiSkills: async (text: string) => {
    const res = await apiClient.post<ApiResponse<AdminAiSkillsPreview>>(
      "/admin/ai/skills-preview",
      { text },
    );
    return res.data;
  },
};
