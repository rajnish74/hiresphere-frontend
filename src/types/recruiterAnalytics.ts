export interface RecruiterSummaryMetrics {
  totalJobs: number;
  activeJobs: number;
  totalApplications: number;
  shortlistedCount: number;
  interviewCount: number;
  offerCount: number;
  hiredCount: number;
  rejectedCount: number;
  confirmedInterviews: number;
  pendingInterviews: number;
  shortlistRatePct: number;
  hireRatePct: number;
  avgDaysToHire: number | null;
}

export interface FunnelStageDTO {
  stage: string;
  label: string;
  count: number;
  conversionPct: number;
}

export interface DailyTrendPointDTO {
  date: string;
  applications: number;
}

export interface JobPerformanceRowDTO {
  jobId: number;
  title: string;
  status: string;
  openings: number;
  applicants: number;
  shortlisted: number;
  interviewing: number;
  hired: number;
  shortlistRatePct: number;
}

export interface RecruiterAnalyticsResponse {
  companyName: string;
  windowDays: number;
  summary: RecruiterSummaryMetrics;
  funnel: FunnelStageDTO[];
  dailyTrend: DailyTrendPointDTO[];
  jobPerformance: JobPerformanceRowDTO[];
}
