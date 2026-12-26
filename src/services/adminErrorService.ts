import { apiClient } from "@/services/apiClient";

export interface SystemErrorItemDto {
  id: number;
  requestId: string | null;
  httpMethod: string;
  path: string;
  exceptionClass: string;
  message: string | null;
  createdAt: string;
}

export interface ErrorMonitorOverviewDto {
  last24hCount: number;
  last7dCount: number;
  totalStoredCount: number;
  retentionDays: number;
  recentErrors: SystemErrorItemDto[];
}

export const adminErrorService = {
  async getOverview(limit = 50): Promise<ErrorMonitorOverviewDto> {
    const res = await apiClient.get<{ data: ErrorMonitorOverviewDto }>(
      "/admin/errors",
      { params: { limit } },
    );
    return res.data.data;
  },

  async purgeExpired(): Promise<number> {
    const res = await apiClient.post<{ data: { deletedRows: number } }>(
      "/admin/errors/purge",
    );
    return res.data.data.deletedRows;
  },

  async clearAll(): Promise<number> {
    const res = await apiClient.delete<{ data: { deletedRows: number } }>(
      "/admin/errors",
    );
    return res.data.data.deletedRows;
  },

  async logSyntheticTest(): Promise<void> {
    await apiClient.post("/admin/errors/test");
  },
};
