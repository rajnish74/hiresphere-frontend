export interface AiQuota {
  dailyTokenLimit: number;
  usedToday: number;
  remaining: number;
  resetsAt: string; // ISO-8601 UTC timestamp
  requestsPerMinute: number;
}

export interface SuggestedSkill {
  name: string;
  onProfile: boolean;
}

export type ResumeSkillSource = "AI" | "KEYWORD";

export interface ResumeSkillSuggestions {
  resumeName: string;
  skills: SuggestedSkill[];
  source: ResumeSkillSource;
  degraded: boolean;
  degradedReason: string | null;
  cached: boolean;
  partial: boolean;
  pagesRead: number;
  totalPages: number;
  contactDetailsRemoved: number;
}

export type FitLabel = "STRONG" | "GOOD" | "PARTIAL" | "LOW" | "UNKNOWN";

export type SkillsMatchStatus =
  | "SCORED"
  | "NO_JOB_SKILLS"
  | "NO_CANDIDATE_SKILLS";

export interface MatchSkillsBreakdown {
  status: SkillsMatchStatus;
  percent: number | null;
  matched: string[];
  missing: string[];
}

export type ExperienceMatchStatus = "MEETS" | "BELOW" | "UNKNOWN";

export interface MatchExperienceBreakdown {
  status: ExperienceMatchStatus;
  candidateYears: number | null;
  requiredMinYears: number;
  requiredMaxYears: number | null;
  shortfallYears: number;
  overqualified: boolean;
  score: number | null;
}

export type LocationMatchStatus =
  | "REMOTE"
  | "SAME_CITY"
  | "DIFFERENT_CITY"
  | "UNKNOWN";

export interface MatchLocationBreakdown {
  status: LocationMatchStatus;
  score: number | null;
  jobLocation: string | null;
  candidateLocation: string | null;
}

export type MatchExplanationSource = "AI" | "TEMPLATE";

export interface MatchExplanation {
  summary: string;
  strengths: string[];
  gaps: string[];
  tip: string;
  source: MatchExplanationSource;
  degraded: boolean;
  degradedReason: string | null;
  cached: boolean;
}

export interface JobMatchResponse {
  jobId: number;
  jobTitle: string;
  companyName: string;
  fitScore: number | null;
  label: FitLabel;
  skills: MatchSkillsBreakdown;
  experience: MatchExperienceBreakdown;
  location: MatchLocationBreakdown;
  explanation: MatchExplanation;
}
