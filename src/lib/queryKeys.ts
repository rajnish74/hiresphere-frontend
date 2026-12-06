import type { SearchJobsParams } from "@/services/jobService";

/** One factory per domain keeps cache keys consistent and invalidation easy. */
export const queryKeys = {
  jobs: {
    all: ["jobs"] as const,
    search: (params: SearchJobsParams) => ["jobs", "search", params] as const,
    facets: (params: SearchJobsParams) => ["jobs", "facets", params] as const,
    detail: (id: number | string) => ["jobs", "detail", String(id)] as const,
    flags: (ids: number[]) => ["jobs", "flags", ids] as const,
  },
  public: {
    stats: ["public", "stats"] as const,
    topCompanies: (limit: number) =>
      ["public", "top-companies", limit] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    unreadCount: ["notifications", "unread-count"] as const,
    list: ["notifications", "list"] as const,
  },
  candidate: {
    dashboard: ["candidate", "dashboard"] as const,
    profileViews: ["candidate", "profile-views"] as const,
  },
  ai: {
    quota: ["ai", "quota"] as const,
    jobMatch: (jobId: number | string, explain: boolean) =>
      ["ai", "job-match", String(jobId), explain] as const,
  },
  admin: {
    all: ["admin"] as const,
    stats: ["admin", "stats"] as const,
    trends: (days: number) => ["admin", "trends", days] as const,
    companies: (status: string, page: number) =>
      ["admin", "companies", status, page] as const,
    users: (params: Record<string, unknown>) =>
      ["admin", "users", params] as const,
    jobs: (params: Record<string, unknown>) =>
      ["admin", "jobs", params] as const,
    reports: (status: string, page: number) =>
      ["admin", "reports", status, page] as const,
    applications: (params: Record<string, unknown>) =>
      ["admin", "applications", params] as const,
    auditLogs: (params: Record<string, unknown>) =>
      ["admin", "audit-logs", params] as const,
    emailLogs: (params: Record<string, unknown>) =>
      ["admin", "email-logs", params] as const,
    aiStatus: ["admin", "ai", "status"] as const,
    aiHealth: ["admin", "ai", "health"] as const,
    aiUsage: (days: number) => ["admin", "ai", "usage", days] as const,
    aiMetrics: ["admin", "ai", "metrics"] as const,
  },
};
