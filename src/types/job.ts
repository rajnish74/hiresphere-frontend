export type JobType = "FULL_TIME" | "PART_TIME" | "INTERNSHIP" | "CONTRACT";
export type WorkMode = "ONSITE" | "HYBRID" | "REMOTE";
export type SalaryPeriod = "YEAR" | "MONTH" | "HOUR";
export type JobSortOption = "NEWEST" | "SALARY_HIGH" | "EXPIRING_SOON";

/** Mirrors com.hiresphere.job.dto.PublicJobSummary */
export interface PublicJobSummary {
  id: number;
  title: string;
  companyId: number;
  companyName: string;
  location: string | null;
  jobType: JobType;
  workMode: WorkMode;
  minExperienceYears: number | null;
  maxExperienceYears: number | null;
  salaryMin: number | null;
  salaryMax: number | null;
  currency: string | null;
  publishedAt: string;
  expiresAt: string | null;
  skills: string[];
  salaryPeriod: SalaryPeriod | null;
}

/** Mirrors com.hiresphere.job.dto.JobFacets */
export interface JobFacets {
  total: number;
  jobType: Partial<Record<JobType, number>>;
  workMode: Partial<Record<WorkMode, number>>;
}

/** Mirrors com.hiresphere.application.dto.JobFlags (only present when logged in). */
export interface JobFlags {
  saved: boolean;
  applicationStatus: string | null;
  matchPercent: number | null;
}

/** Mirrors com.hiresphere.job.dto.PublicJobDetail */
export interface PublicJobDetail extends Omit<PublicJobSummary, "skills"> {
  description: string | null;
  openings: number | null;
  applicants: number;
  skills: string[];
}
