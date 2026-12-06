export interface AssessmentQuestionDTO {
  index: number;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  selectedOption: string | null;
  correctOption: string | null;
  explanation: string | null;
}

export interface AssessmentDTO {
  id: number;
  skillTopic: string;
  difficulty: string;
  totalQuestions: number;
  correctCount: number | null;
  scorePct: number | null;
  passed: boolean;
  timeLimitSeconds: number;
  status: "IN_PROGRESS" | "COMPLETED" | string;
  startedAt: string;
  completedAt: string | null;
  questions: AssessmentQuestionDTO[];
}

export interface VerifiedSkillBadgeDTO {
  skillTopic: string;
  bestScorePct: number;
  difficulty: string;
  verifiedAt: string;
}
