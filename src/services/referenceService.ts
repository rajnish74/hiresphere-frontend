import { apiClient } from "@/services/apiClient";

export interface ReferenceCheck {
  id: number;
  applicationId: number;
  refereeName: string;
  refereeEmail: string;
  relationship: string;
  token: string;
  status: "PENDING" | "COMPLETED" | "EXPIRED" | string;
  expiresAt: string;
  technicalRating: number | null;
  teamworkRating: number | null;
  ownershipRating: number | null;
  communicationRating: number | null;
  overallRating: number | null;
  wouldRehire: boolean | null;
  strengths: string | null;
  growthAreas: string | null;
  submittedAt: string | null;
  createdAt: string;
}

export interface PublicReferenceForm {
  candidateName: string;
  jobTitle: string;
  companyName: string;
  refereeName: string;
  relationship: string;
  status: "PENDING" | "COMPLETED" | "EXPIRED" | string;
  expiresAt: string;
  submittedAt: string | null;
}

export interface SubmitReferencePayload {
  technicalRating: number;
  teamworkRating: number;
  ownershipRating: number;
  communicationRating: number;
  wouldRehire: boolean;
  strengths: string;
  growthAreas?: string;
}

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export const referenceService = {
  async listForRecruiter(applicationId: number): Promise<ReferenceCheck[]> {
    const res = await apiClient.get<ApiEnvelope<ReferenceCheck[]>>(
      `/recruiter/applications/${applicationId}/references`,
    );
    return res.data.data ?? [];
  },

  async createRequest(
    applicationId: number,
    payload: {
      refereeName: string;
      refereeEmail: string;
      relationship: string;
    },
  ): Promise<ReferenceCheck> {
    const res = await apiClient.post<ApiEnvelope<ReferenceCheck>>(
      `/recruiter/applications/${applicationId}/references`,
      payload,
    );
    return res.data.data;
  },

  async getPublicForm(token: string): Promise<PublicReferenceForm> {
    const res = await apiClient.get<ApiEnvelope<PublicReferenceForm>>(
      `/public/references/${token}`,
    );
    return res.data.data;
  },

  async submitPublicForm(
    token: string,
    payload: SubmitReferencePayload,
  ): Promise<PublicReferenceForm> {
    const res = await apiClient.post<ApiEnvelope<PublicReferenceForm>>(
      `/public/references/${token}`,
      payload,
    );
    return res.data.data;
  },
};
