export type InterviewQuestionCategory =
  | "CORE_SKILL"
  | "GAP_PROBE"
  | "SYSTEM_DESIGN";

export type InterviewQuestionDifficulty = "EASY" | "MEDIUM" | "HARD";

export interface InterviewQuestionDTO {
  skill: string;
  category: InterviewQuestionCategory | string;
  difficulty: InterviewQuestionDifficulty | string;
  question: string;
  whatToLookFor: string;
}

export interface InterviewKitResponse {
  applicationId: number;
  jobTitle: string;
  matchedSkills: string[];
  missingSkills: string[];
  focusSummary: string;
  questions: InterviewQuestionDTO[];
  source: "AI" | "TEMPLATE" | string;
  cached: boolean;
  degradedReason: string | null;
}

export interface PracticeQuestionDTO {
  topic: string;
  question: string;
  prepHint: string;
}

export interface InterviewPrepResponse {
  applicationId: number;
  jobTitle: string;
  companyName: string;
  matchedSkills: string[];
  missingSkills: string[];
  overview: string;
  focusTopics: string[];
  practiceQuestions: PracticeQuestionDTO[];
  studyTip: string;
  source: "AI" | "TEMPLATE" | string;
  cached: boolean;
  degradedReason: string | null;
}
