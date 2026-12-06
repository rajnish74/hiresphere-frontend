export interface MockInterviewTurnDTO {
  turnNumber: number;
  topic: string;
  question: string;
  candidateAnswer: string | null;
  score: number | null;
  feedback: string | null;
  idealAnswerHint: string | null;
  answeredAt: string | null;
}

export interface MockInterviewSessionDTO {
  id: number;
  jobId: number | null;
  roleTitle: string;
  difficulty: "EASY" | "MEDIUM" | "HARD" | string;
  status: "IN_PROGRESS" | "COMPLETED" | string;
  overallScore: number | null;
  technicalScore: number | null;
  clarityScore: number | null;
  communicationScore: number | null;
  finalSummary: string | null;
  createdAt: string;
  completedAt: string | null;
  turns: MockInterviewTurnDTO[];
}

export interface StartMockInterviewPayload {
  jobId?: number | null;
  customRole?: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
}
