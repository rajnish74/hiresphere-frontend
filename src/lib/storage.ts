import type { AuthUser } from "@/context/AuthContext";

/**
 * Single place that touches browser storage for auth.
 * Every read is guarded, so a corrupt value can never crash the app on boot.
 *
 * NOTE: tokens in localStorage are readable by any XSS. The production-grade
 * upgrade is an httpOnly refresh-token cookie issued by the backend; because
 * everything goes through this module, that change only touches this file.
 */
const KEYS = {
  access: "accessToken",
  refresh: "refreshToken",
  user: "user",
  avatar: "hiresphere_avatar",
} as const;

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage full / blocked: degrade silently */
  }
}

function safeRemove(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

export const tokenStorage = {
  getAccessToken: () => safeGet(KEYS.access),
  getRefreshToken: () => safeGet(KEYS.refresh),

  setTokens(access: string, refresh: string) {
    safeSet(KEYS.access, access);
    safeSet(KEYS.refresh, refresh);
  },

  getUser(): AuthUser | null {
    const raw = safeGet(KEYS.user);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      safeRemove(KEYS.user);
      return null;
    }
  },

  setUser(user: AuthUser) {
    safeSet(KEYS.user, JSON.stringify(user));
  },

  getAvatar: () => safeGet(KEYS.avatar),
  setAvatar: (value: string) => safeSet(KEYS.avatar, value),
  removeAvatar: () => safeRemove(KEYS.avatar),

  clearSession() {
    safeRemove(KEYS.access);
    safeRemove(KEYS.refresh);
    safeRemove(KEYS.user);
  },
};

/** Fired by the API client when the session can no longer be refreshed. */
export const SESSION_EXPIRED_EVENT = "hiresphere:session-expired";
