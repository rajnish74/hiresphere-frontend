export type AdminUserRole = "CANDIDATE" | "RECRUITER" | "ADMIN";
export type AdminCompanyStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "SUSPENDED";
export type AdminJobStatus = "DRAFT" | "PUBLISHED" | "CLOSED";
export type AdminReportStatus = "OPEN" | "RESOLVED" | "DISMISSED";
export type AdminEmailStatus = "SENT" | "FAILED" | "SKIPPED";

export type AuditAction =
  | "USER_BLOCKED"
  | "USER_UNBLOCKED"
  | "COMPANY_APPROVED"
  | "COMPANY_REJECTED"
  | "COMPANY_SUSPENDED"
  | "JOB_HIDDEN"
  | "JOB_UNHIDDEN"
  | "JOB_REPORT_RESOLVED"
  | "JOB_REPORT_DISMISSED";

export type AuditTargetType = "USER" | "COMPANY" | "JOB" | "JOB_REPORT";

export interface PlatformStats {
  users: {
    total: number;
    byRole: Partial<Record<AdminUserRole, number>>;
    blocked: number;
    unverified: number;
    newLast7Days: number;
  };
  companies: Partial<Record<AdminCompanyStatus, number>>;
  jobs: {
    byStatus: Partial<Record<AdminJobStatus, number>>;
    hidden: number;
  };
  applications: {
    total: number;
    byStatus: Record<string, number>;
    newLast7Days: number;
  };
  generatedAt: string;
}

export interface AdminCompany {
  id: number;
  ownerId: number;
  ownerEmail: string;
  name: string;
  website: string | null;
  industry: string | null;
  description: string | null;
  location: string | null;
  status: AdminCompanyStatus;
  rejectionReason: string | null;
  verifiedAt: string | null;
  createdAt: string;
}

export interface AdminUser {
  id: number;
  fullName: string;
  email: string;
  role: AdminUserRole;
  enabled: boolean;
  emailVerified: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface AdminJob {
  id: number;
  title: string;
  companyId: number;
  companyName: string;
  status: AdminJobStatus;
  hidden: boolean;
  moderationReason: string | null;
  createdAt: string;
}

export interface AdminJobReport {
  id: number;
  jobId: number;
  jobTitle: string;
  reason: string;
  details: string | null;
  status: AdminReportStatus;
  reporterEmail: string;
  openReportsForJob: number;
  resolutionNote: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

export interface AuditLogItem {
  id: number;
  actorId: number;
  actorEmail: string;
  action: AuditAction;
  targetType: AuditTargetType;
  targetId: number;
  details: string | null;
  createdAt: string;
}

export interface EmailLogItem {
  id: number;
  recipient: string;
  subject: string;
  template: string;
  status: AdminEmailStatus;
  attempts: number;
  error: string | null;
  createdAt: string;
}

// --- Admin AI Observability DTOs ---
export interface AdminAiStatus {
  enabled: boolean;
  provider: string;
  model: string | null;
  keyConfigured: boolean;
}

export interface AdminAiHealth {
  enabled: boolean;
  circuit: string;
  consecutiveFailures: number;
  retryInSeconds: number;
  concurrencyLimit: number;
  freeSlots: number;
}

export interface AdminAiFeatureUsage {
  feature: string;
  calls: number;
  ok: number;
  failed: number;
  cached: number;
  tokens: number;
}

export interface AdminAiUsageReport {
  days: number;
  tokensToday: number;
  globalDailyLimit: number;
  byFeature: AdminAiFeatureUsage[];
}

export interface AdminAiMetrics {
  ok: number;
  failed: number;
  cached: number;
  refused: number;
  promptTokens: number;
  outputTokens: number;
  meanLatencyMs: number;
}

export interface AdminAiPing {
  reply: string;
  model: string;
  finishReason: string;
  promptTokens: number;
  outputTokens: number;
  totalTokens: number;
  latencyMs: number;
}

export interface AdminAiSkillsPreview {
  skills: string[];
  source: string;
  degraded: boolean;
  degradedReason: string | null;
  cached: boolean;
  droppedCount: number;
  inputTruncated: boolean;
  promptTokens: number;
  outputTokens: number;
  latencyMs: number;
}

export type AdminApplicationStatus =
  | "APPLIED"
  | "SHORTLISTED"
  | "INTERVIEW"
  | "OFFER"
  | "HIRED"
  | "REJECTED"
  | "WITHDRAWN";

export interface AdminApplication {
  id: number;
  jobId: number;
  jobTitle: string;
  companyId: number;
  companyName: string;
  candidateUserId: number;
  candidateName: string;
  candidateHeadline: string | null;
  status: AdminApplicationStatus;
  appliedAt: string;
  updatedAt: string;
}

export interface DailyTrendPoint {
  date: string; // YYYY-MM-DD
  candidates: number;
  recruiters: number;
  applications: number;
}

export interface PlatformTrends {
  days: number;
  points: DailyTrendPoint[];
}
