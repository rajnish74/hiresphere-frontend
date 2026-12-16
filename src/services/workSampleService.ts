import { apiClient } from "@/services/apiClient";

export interface WorkSampleDraftDto {
  title: string;
  brief: string;
  techStack: string | null;
}

export interface WorkSampleAssignmentDto {
  id: number;
  applicationId: number;
  jobId: number;
  title: string;
  brief: string;
  techStack: string | null;
  starterRepoUrl: string | null;
  dueAt: string;
  status: "ASSIGNED" | "SUBMITTED" | "EVALUATED" | string;
  repoUrl: string | null;
  liveDemoUrl: string | null;
  submissionNotes: string | null;
  submittedAt: string | null;
  codeQualityScore: number | null;
  architectureScore: number | null;
  correctnessScore: number | null;
  documentationScore: number | null;
  overallScorePct: number | null;
  reviewerFeedback: string | null;
  evaluatedAt: string | null;
  createdAt: string;
}

export const workSampleService = {
  async draftWithAi(applicationId: number): Promise<WorkSampleDraftDto> {
    const res = await apiClient.post<{ data: WorkSampleDraftDto }>(
      `/recruiter/applications/${applicationId}/work-sample/ai-draft`,
    );
    return res.data.data;
  },

  async assign(
    applicationId: number,
    payload: {
      title: string;
      brief: string;
      techStack?: string;
      starterRepoUrl?: string;
      dueInDays: number;
    },
  ): Promise<WorkSampleAssignmentDto> {
    const res = await apiClient.post<{ data: WorkSampleAssignmentDto }>(
      `/recruiter/applications/${applicationId}/work-sample`,
      payload,
    );
    return res.data.data;
  },

  async getForRecruiter(
    applicationId: number,
  ): Promise<WorkSampleAssignmentDto | null> {
    const res = await apiClient.get<{ data: WorkSampleAssignmentDto | null }>(
      `/recruiter/applications/${applicationId}/work-sample`,
    );
    return res.data.data;
  },

  async evaluate(
    applicationId: number,
    payload: {
      codeQualityScore: number;
      architectureScore: number;
      correctnessScore: number;
      documentationScore: number;
      reviewerFeedback: string;
    },
  ): Promise<WorkSampleAssignmentDto> {
    const res = await apiClient.post<{ data: WorkSampleAssignmentDto }>(
      `/recruiter/applications/${applicationId}/work-sample/evaluate`,
      payload,
    );
    return res.data.data;
  },

  async getForCandidate(
    applicationId: number,
  ): Promise<WorkSampleAssignmentDto | null> {
    const res = await apiClient.get<{ data: WorkSampleAssignmentDto | null }>(
      `/candidates/me/applications/${applicationId}/work-sample`,
    );
    return res.data.data;
  },

  async submit(
    applicationId: number,
    payload: {
      repoUrl: string;
      liveDemoUrl?: string;
      submissionNotes: string;
    },
  ): Promise<WorkSampleAssignmentDto> {
    const res = await apiClient.post<{ data: WorkSampleAssignmentDto }>(
      `/candidates/me/applications/${applicationId}/work-sample/submit`,
      payload,
    );
    return res.data.data;
  },
};
