/** View-model for a job card. Built from the API by features/jobs/mappers.ts */
export interface JobItem {
  id: number;
  title: string;
  company: string;
  companyId?: number;
  location: string;
  logo: string;
  logoBg: string;
  isVerified?: boolean;
  jobType: string;
  workMode: string;
  experience: string;
  /** null = recruiter did not disclose a range */
  salary: string | null;
  postedTime: string;
  /** null = unknown (signed out, or no resume/skills to compare). Never invented. */
  matchScore: number | null;
  skills: string[];
  isSaved?: boolean;
  applicationStatus?: string | null;
}

/** Only fields the backend really has. Missing = not shown (never invented). */
export interface CompanyInfo {
  id?: number;
  name: string;
  description?: string;
  location?: string;
  industry?: string;
  website?: string;
}

export interface JobDetailData {
  id: string;
  title: string;
  company: string;
  isVerified: boolean;
  location: string;
  jobType: string;
  workMode: string;
  experience: string;
  salary: string | null;
  postedTime: string;
  applicants: number;
  matchScore: number | null;
  skills: string[];
  description: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  companyInfo: CompanyInfo;
  applicationStatus?: string | null;
  /** ISO date the job stops accepting applications (null = no deadline) */
  expiresAt: string | null;
  isSaved: boolean;
}
