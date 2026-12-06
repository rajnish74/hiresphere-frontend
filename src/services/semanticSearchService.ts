import { apiClient } from "@/services/apiClient";
import type { SemanticJobResultDTO } from "@/types/semanticSearch";

interface ApiEnvelope<T> {
  data: T;
}

export const semanticSearchService = {
  async search(query: string, limit = 6): Promise<SemanticJobResultDTO[]> {
    const res = await apiClient.get<ApiEnvelope<SemanticJobResultDTO[]>>(
      "/jobs/semantic-search",
      { params: { q: query, limit } },
    );
    return res.data.data;
  },
};
