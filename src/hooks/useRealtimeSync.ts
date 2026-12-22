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
 * Connects once per authenticated session to /api/v1/notifications/stream.
 * Refetches active TanStack queries and notifies manual useState pages on:
 *  - incoming SSE "notification" events
 *  - SSE reconnect after a drop (catches up missed events)
 *  - browser tab becoming visible again
 */
export function useRealtimeSync() {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated || !user?.id) return;

    let cancelled = false;
    let hasConnectedOnce = false;
    let source: EventSource | null = null;
    let retryTimer: number | null = null;
    let retryDelayMs = 2_000;

    const triggerSync = () => {
      queryClient.invalidateQueries({ refetchType: "active" });
      window.dispatchEvent(new CustomEvent("hiresphere:realtime-sync"));
    };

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
          if (hasConnectedOnce) {
            // Reconnected after a drop — catch up any missed updates
            triggerSync();
          }
          hasConnectedOnce = true;
        });

        source.addEventListener("notification", () => {
          triggerSync();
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

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        window.dispatchEvent(new CustomEvent("hiresphere:realtime-sync"));
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    connect();

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (retryTimer !== null) window.clearTimeout(retryTimer);
      source?.close();
    };
  }, [isAuthenticated, user?.id, queryClient]);
}
