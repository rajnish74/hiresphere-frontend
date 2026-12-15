import { apiClient } from "@/services/apiClient";

export type HiringRecommendation =
  | "STRONG_HIRE"
  | "HIRE"
  | "LEAN_HIRE"
  | "LEAN_NO_HIRE"
  | "NO_HIRE";

export interface InterviewTranscriptSummary {
  id: number;
  interviewId: number;
  candidateName: string;
  jobTitle: string;
  roundTitle: string;
  rawTranscript: string;
  executiveSummary: string;
  recommendation: HiringRecommendation;
  overallScore: number;
  technicalScore: number;
  communicationScore: number;
  problemSolvingScore: number;
  strengths: string[];
  concerns: string[];
  topicsCovered: string[];
  followUpQuestions: string[];
  source: "AI" | "FALLBACK" | string;
  updatedAt: string;
}

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export const transcriptSummaryService = {
  async getSummary(
    interviewId: number,
  ): Promise<InterviewTranscriptSummary | null> {
    const res = await apiClient.get<
      ApiEnvelope<InterviewTranscriptSummary | null>
    >(`/recruiter/interviews/${interviewId}/transcript-summary`);
    return res.data.data ?? null;
  },

  async generateSummary(
    interviewId: number,
    transcript: string,
  ): Promise<InterviewTranscriptSummary> {
    const res = await apiClient.post<ApiEnvelope<InterviewTranscriptSummary>>(
      `/recruiter/interviews/${interviewId}/transcript-summary`,
      { transcript },
    );
    return res.data.data;
  },
};
