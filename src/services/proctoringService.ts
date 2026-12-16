import { apiClient } from "@/services/apiClient";

export interface ProctoringEventDto {
  id: number;
  eventType: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | string;
  detail: string | null;
  occurredAt: string;
}

export interface ProctoringReportDto {
  assignmentId: number;
  testId: number;
  integrityScore: number;
  riskLevel: "CLEAN" | "REVIEW" | "HIGH_RISK" | string;
  tabSwitchCount: number;
  pasteBurstCount: number;
  copyAttemptCount: number;
  fullscreenExitCount: number;
  devtoolsCount: number;
  plagiarismSimilarityPct: number;
  plagiarismMatchedAssignmentId: number | null;
  plagiarismFlagged: boolean;
  summary: string | null;
  computedAt: string;
  events: ProctoringEventDto[];
}

export const proctoringService = {
  async recordEvent(
    assignmentId: number,
    payload: {
      eventType: string;
      detail?: string;
      submissionFingerprint?: string;
    },
  ): Promise<ProctoringReportDto> {
    const res = await apiClient.post<{ data: ProctoringReportDto }>(
      `/candidates/me/screening/${assignmentId}/telemetry`,
      payload,
    );
    return res.data.data;
  },

  async getIntegrityReport(assignmentId: number): Promise<ProctoringReportDto> {
    const res = await apiClient.get<{ data: ProctoringReportDto }>(
      `/recruiter/screening/${assignmentId}/integrity-report`,
    );
    return res.data.data;
  },

  async recomputeIntegrityReport(
    assignmentId: number,
  ): Promise<ProctoringReportDto> {
    const res = await apiClient.post<{ data: ProctoringReportDto }>(
      `/recruiter/screening/${assignmentId}/integrity-report/recompute`,
    );
    return res.data.data;
  },
};
