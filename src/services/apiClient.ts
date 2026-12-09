import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { toast } from "sonner";
import { SESSION_EXPIRED_EVENT, tokenStorage } from "@/lib/storage";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8082/api/v1";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

// Auth endpoints must never trigger a refresh loop.
const NO_REFRESH = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
];

/**
 * Single-flight refresh. The backend rotates refresh tokens and detects reuse,
 * so if five requests 401 at once we must send exactly ONE /auth/refresh call;
 * the others wait for the same promise.
 */
let refreshPromise: Promise<string> | null = null;

function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    const refreshToken = tokenStorage.getRefreshToken();
    if (!refreshToken) return Promise.reject(new Error("No refresh token"));

    refreshPromise = axios
      .post(`${API_BASE_URL}/auth/refresh`, { refreshToken })
      .then((res) => {
        const { accessToken, refreshToken: nextRefresh } = res.data.data;
        tokenStorage.setTokens(accessToken, nextRefresh);
        return accessToken as string;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const status = error.response?.status;
    const url = original?.url ?? "";

    if (status === 429) {
      const retryHeader = error.response?.headers?.["retry-after"];
      const retryAfterSec = retryHeader
        ? Number.parseInt(String(retryHeader), 10)
        : NaN;
      const serverMsg = (
        error.response?.data as { message?: string } | undefined
      )?.message;
      const message =
        Number.isFinite(retryAfterSec) && retryAfterSec > 0
          ? `Too many requests. Please try again in ${retryAfterSec}s.`
          : serverMsg ||
            "Too many requests. Please slow down and try again shortly.";

      toast.warning(message, { id: "rate-limit-toast" });
      return Promise.reject(error);
    }

    const canRefresh =
      status === 401 &&
      original &&
      !original._retry &&
      !NO_REFRESH.some((p) => url.includes(p));

    if (!canRefresh) return Promise.reject(error);

    original._retry = true;
    try {
      const newToken = await refreshAccessToken();
      original.headers.Authorization = `Bearer ${newToken}`;
      return apiClient(original);
    } catch (refreshError) {
      tokenStorage.clearSession();
      // The AuthProvider listens and routes to /login without a full reload.
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
      return Promise.reject(refreshError);
    }
  },
);
