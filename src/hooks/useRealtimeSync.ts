import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL, apiClient } from "@/services/apiClient";

interface StreamTicketEnvelope {
  data: {
    ticket: string;
    expiresInSeconds: number;
  };
}

/**
 * Connects once per authenticated session to the backend SSE stream
 * (/api/v1/notifications/stream). Whenever the server nudges this user
 * (application status change, interview proposed/confirmed, new notification),
 * all currently mounted TanStack queries silently refetch — zero page refresh.
 */
export function useRealtimeSync() {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated || !user?.id) return;

    let cancelled = false;
    let source: EventSource | null = null;
    let retryTimer: number | null = null;
    let retryDelayMs = 2_000;

    const connect = async () => {
      if (cancelled) return;
      try {
        const res = await apiClient.post<StreamTicketEnvelope>(
          "/notifications/stream-ticket",
        );
        const ticket = res.data?.data?.ticket;
        if (cancelled || !ticket) return;

        const url = `${API_BASE_URL}/notifications/stream?ticket=${encodeURIComponent(ticket)}`;
        source = new EventSource(url);

        source.addEventListener("ready", () => {
          retryDelayMs = 2_000;
        });

        source.addEventListener("notification", () => {
          // Only refetches queries currently active on screen (fast & lightweight)
          queryClient.invalidateQueries({ refetchType: "active" });
          window.dispatchEvent(new CustomEvent("hiresphere:realtime-sync"));
        });

        source.onerror = () => {
          source?.close();
          source = null;
          if (!cancelled) {
            retryTimer = window.setTimeout(connect, retryDelayMs);
            retryDelayMs = Math.min(retryDelayMs * 2, 30_000);
          }
        };
      } catch {
        if (!cancelled) {
          retryTimer = window.setTimeout(connect, retryDelayMs);
          retryDelayMs = Math.min(retryDelayMs * 2, 30_000);
        }
      }
    };

    connect();

    return () => {
      cancelled = true;
      if (retryTimer !== null) window.clearTimeout(retryTimer);
      source?.close();
    };
  }, [isAuthenticated, user?.id, queryClient]);
}
