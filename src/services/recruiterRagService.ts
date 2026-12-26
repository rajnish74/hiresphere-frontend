import { apiClient } from "@/services/apiClient";

export interface RagStatusDto {
  indexedDocuments: number;
  lastIndexedAt: string | null;
}

export interface SyncResultDto {
  indexedApplicants: number;
  embeddingModel: string;
}

export interface RetrievedApplicantDto {
  applicationId: number;
  jobId: number | null;
  candidateName: string;
  jobTitle: string;
  snippet: string;
  similarityPercent: number;
}

export interface RagAskResponseDto {
  answer: string;
  embeddingModel: string;
  aiGrounded: boolean;
  sources: RetrievedApplicantDto[];
}

export const recruiterRagService = {
  async getStatus(): Promise<RagStatusDto> {
    const res = await apiClient.get<{ data: RagStatusDto }>(
      "/recruiter/rag/status",
    );
    return res.data.data;
  },

  async syncIndex(): Promise<SyncResultDto> {
    const res = await apiClient.post<{ data: SyncResultDto }>(
      "/recruiter/rag/sync",
    );
    return res.data.data;
  },

  async ask(question: string, topK = 5): Promise<RagAskResponseDto> {
    const res = await apiClient.post<{ data: RagAskResponseDto }>(
      "/recruiter/rag/ask",
      { question, topK },
    );
    return res.data.data;
  },
};
