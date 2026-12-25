import { apiClient } from "@/services/apiClient";

export interface StepInput {
  delayDays: number;
  subjectTemplate: string;
  bodyTemplate: string;
}

export interface OutreachStep extends StepInput {
  id: number;
  stepOrder: number;
}

export interface OutreachSequence {
  id: number;
  name: string;
  jobTitle: string;
  status: "ACTIVE" | "PAUSED" | string;
  steps: OutreachStep[];
  enrolledCount: number;
  activeCount: number;
  repliedCount: number;
  completedCount: number;
  emailsSentCount: number;
  createdAt: string;
}

export interface OutreachEnrollment {
  id: number;
  sequenceId: number;
  candidateName: string;
  candidateEmail: string;
  currentStepOrder: number;
  totalSteps: number;
  status: "ACTIVE" | "PAUSED" | "REPLIED" | "COMPLETED" | "STOPPED" | string;
  nextSendAt: string | null;
  lastSentAt: string | null;
  replyMessage?: string | null;
  repliedAt?: string | null;
  createdAt: string;
}

export interface OutreachAiDraft {
  suggestedName: string;
  steps: StepInput[];
  source: string;
}

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export const outreachService = {
  async listSequences(): Promise<OutreachSequence[]> {
    const res = await apiClient.get<ApiEnvelope<OutreachSequence[]>>(
      "/recruiter/outreach/sequences",
    );
    return res.data.data ?? [];
  },

  async createSequence(payload: {
    name: string;
    jobTitle: string;
    steps: StepInput[];
  }): Promise<OutreachSequence> {
    const res = await apiClient.post<ApiEnvelope<OutreachSequence>>(
      "/recruiter/outreach/sequences",
      payload,
    );
    return res.data.data;
  },

  async updateSequenceStatus(
    sequenceId: number,
    status: "ACTIVE" | "PAUSED",
  ): Promise<OutreachSequence> {
    const res = await apiClient.patch<ApiEnvelope<OutreachSequence>>(
      `/recruiter/outreach/sequences/${sequenceId}/status`,
      null,
      { params: { status } },
    );
    return res.data.data;
  },

  async deleteSequence(sequenceId: number): Promise<void> {
    await apiClient.delete(`/recruiter/outreach/sequences/${sequenceId}`);
  },

  async listEnrollments(sequenceId: number): Promise<OutreachEnrollment[]> {
    const res = await apiClient.get<ApiEnvelope<OutreachEnrollment[]>>(
      `/recruiter/outreach/sequences/${sequenceId}/enrollments`,
    );
    return res.data.data ?? [];
  },

  async enrollCandidate(
    sequenceId: number,
    payload: { candidateName: string; candidateEmail: string },
  ): Promise<OutreachEnrollment> {
    const res = await apiClient.post<ApiEnvelope<OutreachEnrollment>>(
      `/recruiter/outreach/sequences/${sequenceId}/enrollments`,
      payload,
    );
    return res.data.data;
  },

  async updateEnrollmentStatus(
    enrollmentId: number,
    status: "ACTIVE" | "PAUSED" | "REPLIED" | "STOPPED",
  ): Promise<OutreachEnrollment> {
    const res = await apiClient.patch<ApiEnvelope<OutreachEnrollment>>(
      `/recruiter/outreach/enrollments/${enrollmentId}/status`,
      null,
      { params: { status } },
    );
    return res.data.data;
  },

  async dispatchNow(
    sequenceId: number,
    forceNextStep = false,
  ): Promise<{ dispatched: number }> {
    const res = await apiClient.post<ApiEnvelope<{ dispatched: number }>>(
      `/recruiter/outreach/sequences/${sequenceId}/dispatch-now`,
      null,
      { params: { forceNextStep } },
    );
    return res.data.data;
  },

  async aiDraft(
    jobTitle: string,
    pitchNotes: string,
  ): Promise<OutreachAiDraft> {
    const res = await apiClient.post<ApiEnvelope<OutreachAiDraft>>(
      "/recruiter/outreach/ai-draft",
      { jobTitle, pitchNotes },
    );
    return res.data.data;
  },
};
