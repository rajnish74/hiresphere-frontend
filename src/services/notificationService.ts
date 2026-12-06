import { apiClient } from "./apiClient";
import type { ApiResponse, PageResponse } from "@/types/api";
import type { AppNotification } from "@/types/notification";

export const notificationService = {
  // GET /api/v1/notifications?unread=&page=&size=
  list: async (
    params: { unread?: boolean; page?: number; size?: number } = {},
  ) => {
    const res = await apiClient.get<ApiResponse<PageResponse<AppNotification>>>(
      "/notifications",
      { params },
    );
    return res.data;
  },

  // GET /api/v1/notifications/unread-count
  unreadCount: async () => {
    const res = await apiClient.get<ApiResponse<{ count: number }>>(
      "/notifications/unread-count",
    );
    return res.data;
  },

  // POST /api/v1/notifications/{id}/read
  markRead: async (id: number) => {
    const res = await apiClient.post<ApiResponse<null>>(
      `/notifications/${id}/read`,
    );
    return res.data;
  },

  // POST /api/v1/notifications/read-all
  markAllRead: async () => {
    const res = await apiClient.post<ApiResponse<{ updated: number }>>(
      "/notifications/read-all",
    );
    return res.data;
  },
};
