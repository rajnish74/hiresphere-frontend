import { apiClient } from "@/services/apiClient";

export interface BehavioralOptionDto {
  key: string;
  text: string;
}

export interface BehavioralScenarioDto {
  id: number;
  theme: string;
  prompt: string;
  options: BehavioralOptionDto[];
}

export interface BehavioralAssessmentDto {
  id: number;
  applicationId: number;
  status: "ASSIGNED" | "COMPLETED" | string;
  ownershipScore: number | null;
  collaborationScore: number | null;
  adaptabilityScore: number | null;
  communicationScore: number | null;
  executionScore: number | null;
  overallFitScore: number | null;
  archetype: string | null;
  summary: string | null;
  probeQuestions: string[];
  assignedAt: string;
  completedAt: string | null;
  scenarios: BehavioralScenarioDto[];
}

export const behavioralService = {
  async assign(applicationId: number): Promise<BehavioralAssessmentDto> {
    const res = await apiClient.post<{ data: BehavioralAssessmentDto }>(
      `/recruiter/applications/${applicationId}/behavioral`,
    );
    return res.data.data;
  },

  async getForRecruiter(
    applicationId: number,
  ): Promise<BehavioralAssessmentDto | null> {
    const res = await apiClient.get<{ data: BehavioralAssessmentDto | null }>(
      `/recruiter/applications/${applicationId}/behavioral`,
    );
    return res.data.data;
  },

  async getForCandidate(
    applicationId: number,
  ): Promise<BehavioralAssessmentDto | null> {
    const res = await apiClient.get<{ data: BehavioralAssessmentDto | null }>(
      `/candidates/me/applications/${applicationId}/behavioral`,
    );
    return res.data.data;
  },

  async submit(
    applicationId: number,
    answers: Record<number, string>,
  ): Promise<BehavioralAssessmentDto> {
    const res = await apiClient.post<{ data: BehavioralAssessmentDto }>(
      `/candidates/me/applications/${applicationId}/behavioral/submit`,
      { answers },
    );
    return res.data.data;
  },
};
