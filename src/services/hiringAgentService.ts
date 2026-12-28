import { apiClient } from "@/services/apiClient";

export interface AgentStepTrace {
  stepNumber: number;
  phase: string;
  title: string;
  summary: string;
  durationMs: number;
}

export interface ProposedOutreachDraft {
  applicationId: number;
  jobId: number | null;
  candidateName: string;
  jobTitle: string;
  semanticMatchPercent: number;
  verdict: string;
  strengths: string;
  gaps: string;
  draftSubject: string;
  draftBody: string;
}

export interface HiringAgentResponse {
  runId: string;
  scopeLabel: string;
  goal: string;
  embeddingModel: string;
  aiSynthesized: boolean;
  totalDurationMs: number;
  trace: AgentStepTrace[];
  drafts: ProposedOutreachDraft[];
}

export interface SendConfirmation {
  applicationId: number;
  candidateName: string;
  recipientEmail: string;
  subject: string;
  sentAt: string;
}

export const hiringAgentService = {
  runWorkflow: async (payload: {
    jobId?: number | null;
    goal?: string;
    maxCandidates?: number;
  }): Promise<HiringAgentResponse> => {
    const res = await apiClient.post("/recruiter/agent/run", payload);
    return res.data.data;
  },
  approveAndSend: async (payload: {
    applicationId: number;
    subject: string;
    body: string;
  }): Promise<SendConfirmation> => {
    const res = await apiClient.post("/recruiter/agent/approve-send", payload);
    return res.data.data;
  },
};
