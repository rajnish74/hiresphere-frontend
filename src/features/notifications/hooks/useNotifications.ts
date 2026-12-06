import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { notificationService } from "@/services/notificationService";
import { queryKeys } from "@/lib/queryKeys";
import { getErrorMessage } from "@/lib/errors";
import type { ApiResponse, PageResponse } from "@/types/api";
import type { AppNotification } from "@/types/notification";

const POLL_MS = 30_000;

type ListCache = ApiResponse<PageResponse<AppNotification>> | undefined;
type CountCache = ApiResponse<{ count: number }> | undefined;

/** Unread badge number. Polls every 30s while the tab is visible. */
export function useUnreadCount() {
  return useQuery({
    queryKey: queryKeys.notifications.unreadCount,
    queryFn: notificationService.unreadCount,
    refetchInterval: POLL_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    select: (res) => res.data.count,
  });
}

/** Latest notifications. Only fetched while the dropdown is open. */
export function useNotificationList(enabled: boolean, size = 10) {
  return useQuery({
    queryKey: [...queryKeys.notifications.list, size],
    queryFn: () => notificationService.list({ size }),
    enabled,
    staleTime: 0, // always fresh when the panel opens
    select: (res) => res.data.content,
  });
}

export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => notificationService.markRead(id),
    onMutate: (id) => {
      // Optimistic: mark the row read and drop the badge immediately.
      qc.setQueriesData<ListCache>(
        { queryKey: queryKeys.notifications.list },
        (old) =>
          old
            ? {
                ...old,
                data: {
                  ...old.data,
                  content: old.data.content.map((n) =>
                    n.id === id ? { ...n, read: true } : n,
                  ),
                },
              }
            : old,
      );
      qc.setQueryData<CountCache>(queryKeys.notifications.unreadCount, (old) =>
        old
          ? { ...old, data: { count: Math.max(0, old.data.count - 1) } }
          : old,
      );
    },
    onSettled: () =>
      qc.invalidateQueries({ queryKey: queryKeys.notifications.all }),
  });
}

export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationService.markAllRead,
    onSuccess: () => {
      qc.setQueriesData<ListCache>(
        { queryKey: queryKeys.notifications.list },
        (old) =>
          old
            ? {
                ...old,
                data: {
                  ...old.data,
                  content: old.data.content.map((n) => ({ ...n, read: true })),
                },
              }
            : old,
      );
      qc.setQueryData<CountCache>(queryKeys.notifications.unreadCount, (old) =>
        old ? { ...old, data: { count: 0 } } : old,
      );
    },
    onError: (err) =>
      toast.error("Could not mark as read", {
        description: getErrorMessage(err),
      }),
    onSettled: () =>
      qc.invalidateQueries({ queryKey: queryKeys.notifications.all }),
  });
}
