import { apiClient } from "./apiClient";

export interface ParsedExperience {
  company: string;
  title: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface ParsedEducation {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startYear: number;
  endYear: number;
}

export interface ParsedProject {
  name: string;
  description: string;
  techStack: string;
  projectUrl: string;
}

export interface ParsedResumeData {
  fileName: string;
  piiRedactedCount: number;
  headline: string;
  summary: string;
  location: string;
  linkedinUrl: string;
  githubUrl: string;
  skills: string[];
  experiences: ParsedExperience[];
  educations: ParsedEducation[];
  projects: ParsedProject[];
}

export const resumeParserService = {
  parseResume: async (): Promise<ParsedResumeData> => {
    const res = await apiClient.post("/candidates/me/ai/parse-resume", {
      consent: true,
    });
    return res.data.data;
  },
};
