export interface ScreeningQuestionDTO {
  index?: number;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption?: string | null;
}

export interface ScreeningTestDTO {
  id: number;
  jobId: number;
  title: string;
  passCutoffPct: number;
  timeLimitMinutes: number;
  autoShortlist: boolean;
  questions: ScreeningQuestionDTO[];
}

export interface SaveScreeningTestPayload {
  title: string;
  passCutoffPct: number;
  timeLimitMinutes: number;
  autoShortlist: boolean;
  questions: Array<{
    questionText: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctOption: string;
  }>;
}

export interface ScreeningAssignmentDTO {
  assignmentId: number;
  applicationId: number;
  testTitle: string;
  passCutoffPct: number;
  timeLimitMinutes: number;
  autoShortlist: boolean;
  status: "ASSIGNED" | "COMPLETED" | string;
  scorePct: number | null;
  correctCount: number | null;
  totalQuestions: number | null;
  passed: boolean;
  tabSwitchCount: number;
  assignedAt: string;
  completedAt: string | null;
  questions: ScreeningQuestionDTO[];
}
