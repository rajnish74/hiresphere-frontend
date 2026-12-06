export type ApplicationStatus =
  | "in-review"
  | "shortlisted"
  | "interview"
  | "offer"
  | "hired"
  | "rejected";

export interface ApplicationTimelineStep {
  title: string;
  description: string;
  date: string;
  isCompleted: boolean;
}

export interface ApplicationItem {
  id: number;
  jobId: number;
  jobTitle: string;
  company: string;
  companyLogo: string;
  logoBg: string;
  location: string;
  appliedDate: string;
  salary: string;
  jobType: string;
  status: ApplicationStatus;
  statusLabel: string;
  timeline: ApplicationTimelineStep[];
}

export interface DashboardMetric {
  title: string;
  count: number;
  trend: string;
  iconName: "applications" | "shortlisted" | "interviews" | "views";
}

export interface RecentAppItem {
  id: number;
  role: string;
  company: string;
  logo: string;
  logoBg: string;
  status: ApplicationStatus;
  statusLabel: string;
  updatedAt: string;
}

export interface RecommendedJobItem {
  id: number;
  role: string;
  company: string;
  location: string;
  logo: string;
  type: string;
  workMode: string;
  exp: string;
  salary: string;
  matchPercent?: number | null;
}

// Exact Spring Boot CandidateDashboard DTO
export interface ProfileCompletenessResult {
  percentage: number;
  missing: string[];
}

export interface WeeklyChange {
  applications: number;
  shortlisted: number;
  interviews: number;
}

export interface CandidateDashboardResponse {
  profile: ProfileCompletenessResult;
  totalApplications: number;
  applicationsByStatus: Record<string, number>;
  thisWeek: WeeklyChange;
  savedJobs: number;
  profileViewers30d: number;
  recentApplications: {
    id: number;
    jobId: number;
    jobTitle: string;
    companyName: string;
    status: string;
    appliedAt: string;
    updatedAt: string;
  }[];
}
