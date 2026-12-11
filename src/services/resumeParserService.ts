import { apiClient } from "./apiClient";

export interface ParsedExperience {
  company: string;
  title: string;
  location?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  description?: string | null;
}

export interface ParsedEducation {
  institution: string;
  degree: string;
  fieldOfStudy?: string | null;
  startYear?: number | string | null;
  endYear?: number | string | null;
  grade?: string | null;
}

export interface ParsedProject {
  title: string;
  description?: string | null;
  techStack?: string | null;
  projectUrl?: string | null;
  repoUrl?: string | null;
}

export interface ParsedResumeProfile {
  resumeName: string;
  contactDetailsRemoved: number;
  headline?: string | null;
  summary?: string | null;
  location?: string | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  portfolioUrl?: string | null;
  skills: string[];
  experience: ParsedExperience[];
  education: ParsedEducation[];
  projects: ParsedProject[];
}

export const resumeParserService = {
  parseResume: async (): Promise<ParsedResumeProfile> => {
    const res = await apiClient.post("/candidates/me/ai/parse-resume", {
      consent: true,
    });
    const raw = res.data?.data ?? res.data ?? {};
    // Normalize plural/singular keys from backend so UI never crashes on undefined.length
    return {
      resumeName: raw.resumeName ?? "resume.pdf",
      contactDetailsRemoved: raw.contactDetailsRemoved ?? 0,
      headline: raw.headline ?? null,
      summary: raw.summary ?? null,
      location: raw.location ?? null,
      linkedinUrl: raw.linkedinUrl ?? null,
      githubUrl: raw.githubUrl ?? null,
      portfolioUrl: raw.portfolioUrl ?? null,
      skills: Array.isArray(raw.skills) ? raw.skills : [],
      experience: Array.isArray(raw.experience)
        ? raw.experience
        : Array.isArray(raw.experiences)
          ? raw.experiences
          : [],
      education: Array.isArray(raw.education)
        ? raw.education
        : Array.isArray(raw.educations)
          ? raw.educations
          : [],
      projects: Array.isArray(raw.projects) ? raw.projects : [],
    };
  },
};
