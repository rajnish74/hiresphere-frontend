import { apiClient } from "./apiClient";

export type OutboxStatus = "PENDING" | "PROCESSED" | "DEAD";

export interface OutboxEventDto {
  id: number;
  aggregateType: string;
  aggregateId: string;
  eventType: string;
  status: OutboxStatus;
  retryCount: number;
  maxRetries: number;
  nextAttemptAt: string;
  lastError: string | null;
  createdAt: string;
  processedAt: string | null;
}

export interface OutboxStats {
  pending: number;
  processed: number;
  dead: number;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export const outboxService = {
  list: async (
    status?: OutboxStatus,
    page = 0,
    size = 20,
  ): Promise<PageResponse<OutboxEventDto>> => {
    const res = await apiClient.get("/admin/outbox", {
      params: { status: status || undefined, page, size },
    });
    return res.data?.data ?? res.data;
  },

  stats: async (): Promise<OutboxStats> => {
    const res = await apiClient.get("/admin/outbox/stats");
    return res.data?.data ?? res.data;
  },

  replay: async (id: number): Promise<OutboxEventDto> => {
    const res = await apiClient.post(`/admin/outbox/${id}/replay`);
    return res.data?.data ?? res.data;
  },

  replayAllDead: async (): Promise<{ requeued: number }> => {
    const res = await apiClient.post("/admin/outbox/replay-dead");
    return res.data?.data ?? res.data;
  },
};
