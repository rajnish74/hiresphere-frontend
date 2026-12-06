export type ResumeTemplateId = "classic" | "modern" | "compact";

export interface ResumeExperience {
  id: string;
  company: string;
  title: string;
  location: string;
  startDate: string;
  endDate: string;
  bullets: string;
}

export interface ResumeProject {
  id: string;
  title: string;
  techStack: string;
  description: string;
}

export interface ResumeEducation {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startYear: string;
  endYear: string;
  grade: string;
}

export interface ResumeData {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  summary: string;
  skills: string[];
  experience: ResumeExperience[];
  projects: ResumeProject[];
  education: ResumeEducation[];
}

export interface TargetJobRef {
  id: number;
  title: string;
  companyName: string;
  skills: string[];
}

export interface RawProfilePayload {
  headline?: string | null;
  summary?: string | null;
  location?: string | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  portfolioUrl?: string | null;
  skills?: string[];
  experience?: Array<{
    id?: number;
    company?: string;
    title?: string;
    location?: string;
    startDate?: string;
    endDate?: string;
    description?: string;
  }>;
  projects?: Array<{
    id?: number;
    title?: string;
    techStack?: string;
    description?: string;
  }>;
  education?: Array<{
    id?: number;
    institution?: string;
    degree?: string;
    fieldOfStudy?: string;
    startYear?: number | string;
    endYear?: number | string;
    grade?: string;
  }>;
}

export function mapProfileToResumeData(
  profile: RawProfilePayload | null | undefined,
  user:
    | { fullName?: string; email?: string; phone?: string }
    | null
    | undefined,
): ResumeData {
  return {
    fullName: user?.fullName || "Your Name",
    headline: profile?.headline || "",
    email: user?.email || "",
    phone: user?.phone || "",
    location: profile?.location || "",
    linkedinUrl: profile?.linkedinUrl || "",
    githubUrl: profile?.githubUrl || "",
    portfolioUrl: profile?.portfolioUrl || "",
    summary: profile?.summary || "",
    skills: profile?.skills ?? [],
    experience: (profile?.experience ?? []).map((e, idx) => ({
      id: String(e.id ?? `exp-${idx}`),
      company: e.company || "",
      title: e.title || "",
      location: e.location || "",
      startDate: e.startDate || "",
      endDate: e.endDate || "Present",
      bullets: e.description || "",
    })),
    projects: (profile?.projects ?? []).map((p, idx) => ({
      id: String(p.id ?? `proj-${idx}`),
      title: p.title || "",
      techStack: p.techStack || "",
      description: p.description || "",
    })),
    education: (profile?.education ?? []).map((ed, idx) => ({
      id: String(ed.id ?? `edu-${idx}`),
      institution: ed.institution || "",
      degree: ed.degree || "",
      fieldOfStudy: ed.fieldOfStudy || "",
      startYear: ed.startYear ? String(ed.startYear) : "",
      endYear: ed.endYear ? String(ed.endYear) : "",
      grade: ed.grade || "",
    })),
  };
}
