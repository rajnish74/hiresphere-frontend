import { apiClient } from "@/services/apiClient";

export type ApiKeyScope = "JOBS_READ" | "APPLICATIONS_READ";

export interface ApiKeySummaryDto {
  id: number;
  name: string;
  keyPrefix: string;
  scopes: string[];
  requestCount: number;
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export interface CreatedApiKeyDto {
  key: ApiKeySummaryDto;
  rawKey: string;
}

export const apiKeyService = {
  async list(): Promise<ApiKeySummaryDto[]> {
    const res = await apiClient.get<{ data: ApiKeySummaryDto[] }>(
      "/recruiter/api-keys",
    );
    return res.data.data;
  },

  async create(name: string, scopes: ApiKeyScope[]): Promise<CreatedApiKeyDto> {
    const res = await apiClient.post<{ data: CreatedApiKeyDto }>(
      "/recruiter/api-keys",
      { name, scopes },
    );
    return res.data.data;
  },

  async revoke(keyId: number): Promise<void> {
    await apiClient.delete(`/recruiter/api-keys/${keyId}`);
  },
};
