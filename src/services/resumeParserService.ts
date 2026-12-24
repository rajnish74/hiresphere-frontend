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
    const rawProjects = Array.isArray(raw.projects) ? raw.projects : [];

    // Backend serializes ParsedProject with `name`, whereas UI/mapper expects `title`
    const normalizedProjects: ParsedProject[] = rawProjects
      .map((p: Record<string, unknown>) => ({
        title: String(p.title ?? p.name ?? p.projectName ?? "").trim(),
        description: typeof p.description === "string" ? p.description : null,
        techStack:
          typeof (p.techStack ?? p.technologies ?? p.tech_stack) === "string"
            ? String(p.techStack ?? p.technologies ?? p.tech_stack)
            : null,
        projectUrl:
          typeof (p.projectUrl ?? p.url ?? p.link) === "string"
            ? String(p.projectUrl ?? p.url ?? p.link)
            : null,
        repoUrl:
          typeof (p.repoUrl ?? p.githubUrl) === "string"
            ? String(p.repoUrl ?? p.githubUrl)
            : null,
      }))
      .filter((p: ParsedProject) => p.title.length > 0);

    // Normalize plural/singular keys from backend so UI never crashes on undefined.length
    return {
      resumeName: raw.resumeName ?? raw.fileName ?? "resume.pdf",
      contactDetailsRemoved:
        raw.contactDetailsRemoved ?? raw.piiRedactedCount ?? 0,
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
      projects: normalizedProjects,
    };
  },
};
