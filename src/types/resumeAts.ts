export interface AtsPillarDTO {
  label: string;
  score: number;
  max: number;
}

export interface AtsRewriteSuggestionDTO {
  section: string;
  issue: string;
  suggestion: string;
}

export interface ResumeAtsScanResponse {
  fileName: string;
  pages: number;
  wordCount: number;
  atsScore: number;
  grade: "Strong" | "Good" | "Needs Work" | string;
  pillars: AtsPillarDTO[];
  matchedKeywords: string[];
  missingKeywords: string[];
  targetJobTitle: string | null;
  summary: string;
  strengths: string[];
  criticalIssues: string[];
  rewriteSuggestions: AtsRewriteSuggestionDTO[];
  redactedPiiCount: number;
  source: "AI" | "TEMPLATE" | string;
  cached: boolean;
  degradedReason: string | null;
}
