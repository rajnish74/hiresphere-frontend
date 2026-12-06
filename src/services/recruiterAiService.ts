import { apiClient } from "@/services/apiClient";

export type JdLevel = "INTERN" | "JUNIOR" | "MID" | "SENIOR" | "LEAD";

export interface LanguageFlag {
  rule: string;
  category: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  matched: string;
  start: number;
  end: number;
  message: string;
  suggestion: string;
}

export interface LanguageCheckResponse {
  text: string;
  flags: LanguageFlag[];
  high: number;
  medium: number;
  low: number;
  truncated: boolean;
}

export interface GenerateJdRequest {
  title: string;
  level?: JdLevel;
  skills?: string[];
  minExperienceYears?: number;
  workMode?: string;
  location?: string;
  highlights?: string[];
}

export interface JobDescriptionResponse {
  description: string;
  sections: {
    about: string;
    responsibilities: string[];
    requirements: string[];
    niceToHave: string[];
  };
  source: string;
  degraded: boolean;
  degradedReason?: string | null;
  cached: boolean;
  language?: {
    high: number;
    medium: number;
    low: number;
    truncated: boolean;
    flags: LanguageFlag[];
  } | null;
}

export interface ApplicantSummaryResponse {
  applicationId: number;
  jobTitle: string;
  overview: string;
  matches: string[];
  gaps: string[];
  coverLetter: string[];
  coverLetterProvided: boolean;
  source: string;
  reason?: string | null;
  degraded: boolean;
  cached: boolean;
}

export const recruiterAiService = {
  async generateJobDescription(
    payload: GenerateJdRequest,
  ): Promise<JobDescriptionResponse> {
    const res = await apiClient.post("/recruiter/ai/job-description", payload);
    return (res.data?.data ?? res.data) as JobDescriptionResponse;
  },

  async checkInclusiveLanguage(text: string): Promise<LanguageCheckResponse> {
    const res = await apiClient.post("/recruiter/language-check", { text });
    return (res.data?.data ?? res.data) as LanguageCheckResponse;
  },

  async summariseApplicant(
    applicationId: number,
  ): Promise<ApplicantSummaryResponse> {
    const res = await apiClient.post(
      `/recruiter/applications/${applicationId}/ai-summary`,
    );
    return (res.data?.data ?? res.data) as ApplicantSummaryResponse;
  },
};
