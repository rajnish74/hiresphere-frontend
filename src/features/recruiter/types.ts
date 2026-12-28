export type JobStatus = "DRAFT" | "PUBLISHED" | "CLOSED";
export type JobType = "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP";
export type WorkMode = "ONSITE" | "HYBRID" | "REMOTE";
export type SalaryPeriod = "YEAR" | "MONTH" | "HOUR";
export type CompanyStatus = "PENDING" | "APPROVED" | "REJECTED";

export type ApplicationStatus =
  | "APPLIED"
  | "SHORTLISTED"
  | "INTERVIEW"
  | "OFFER"
  | "HIRED"
  | "REJECTED"
  | "WITHDRAWN";

export interface CompanyResponse {
  id: number;
  ownerId?: number;
  name: string;
  website?: string;
  industry?: string;
  description?: string;
  location?: string;
  status?: CompanyStatus;
  verificationStatus?: CompanyStatus;
  rejectionReason?: string;
  verifiedAt?: string;
  createdAt?: string;
}

export interface CompanyRequest {
  name: string;
  website?: string;
  industry?: string;
  description?: string;
  location?: string;
}

export interface JobRequest {
  title: string;
  description: string;
  location?: string;
  jobType: JobType;
  workMode: WorkMode;
  minExperienceYears: number;
  maxExperienceYears?: number;
  salaryMin?: number;
  salaryMax?: number;
  salaryPeriod?: SalaryPeriod;
  openings: number;
  expiresAt?: string;
  skills: string[];
}

export interface JobSummaryResponse {
  hidden?: boolean;
  moderationReason?: string | null;
  id: number;
  title: string;
  location?: string;
  jobType: string;
  workMode: string;
  status: JobStatus;
  salaryPeriod?: SalaryPeriod;
  publishedAt?: string;
  expiresAt?: string;
  createdAt: string;
}

export interface JobResponse {
  id: number;
  companyId?: number;
  title: string;
  description: string;
  location?: string;
  jobType: string;
  workMode: string;
  minExperienceYears: number;
  maxExperienceYears?: number;
  salaryMin?: number;
  salaryMax?: number;
  salaryPeriod?: SalaryPeriod;
  currency: string;
  openings: number;
  status: JobStatus;
  skills: string[];
  companyName?: string;
  publishedAt?: string;
  expiresAt?: string;
  closedAt?: string;
  createdAt: string;
}

export interface RecruiterApplicationSummary {
  id: number;
  candidateName?: string;
  applicantName?: string;
  candidateHeadline?: string;
  applicantEmail?: string;
  candidateUserId?: number;
  applicantUserId?: number;
  status: ApplicationStatus;
  resumeName?: string;
  appliedAt: string;
  expectedSalary?: number | string;
  currentLocation?: string;
  availableFrom?: string;
}

export interface TimelineEntry {
  id?: number;
  fromStatus?: string;
  toStatus: string;
  changedAt: string;
  note?: string;
}

export interface RecruiterApplicationResponse {
  id: number;
  jobId?: number;
  jobTitle?: string;
  candidateUserId?: number;
  applicantUserId?: number;
  candidateName?: string;
  applicantName?: string;
  candidateHeadline?: string;
  applicantEmail?: string;
  status: ApplicationStatus;
  allowedNextStatuses?: ApplicationStatus[];
  coverLetter?: string;
  resumeName?: string;
  appliedAt: string;
  phone?: string;
  currentLocation?: string;
  expectedSalary?: number | string;
  availableFrom?: string;
  timeline?: TimelineEntry[];
}

export interface StatusChangeRequest {
  status: ApplicationStatus;
  note?: string;
}

export interface EducationItem {
  id?: number;
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startYear?: number;
  endYear?: number;
  grade?: string;
}

export interface ExperienceItem {
  id?: number;
  company?: string;
  companyName?: string;
  title: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  current?: boolean;
  description?: string;
}

export interface ProjectItem {
  id?: number;
  title: string;
  description?: string;
  techStack?: string;
  projectUrl?: string;
  repoUrl?: string;
}

export interface CandidateProfileView {
  userId: number;
  fullName: string;
  email?: string;
  phone?: string;
  headline?: string;
  summary?: string;
  location?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  openToWork?: boolean;
  skills: string[];
  education?: EducationItem[];
  experience?: ExperienceItem[];
  projects?: ProjectItem[];
}
