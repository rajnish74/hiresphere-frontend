import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";
import { authService } from "@/services/authService";
import { SESSION_EXPIRED_EVENT, tokenStorage } from "@/lib/storage";
import { getErrorMessage } from "@/lib/errors";
import { queryClient } from "@/lib/queryClient";

export type UserRole = "CANDIDATE" | "RECRUITER" | "ADMIN";

export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  role: UserRole;
  emailVerified: boolean;
  phone?: string;
  avatarUrl?: string | null;
}

interface LoginResult {
  success: boolean;
  emailVerified: boolean;
  user?: AuthUser;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  avatarUrl: string | null;
  updateAvatar: (base64OrUrl: string) => void;
  removeAvatar: () => void;
  login: (email: string, password: string) => Promise<LoginResult>;
  register: (
    fullName: string,
    email: string,
    password: string,
    role: "CANDIDATE" | "RECRUITER",
  ) => Promise<boolean>;
  logout: () => void;
  refreshUser: () => Promise<AuthUser | null>;
  setUser: React.Dispatch<React.SetStateAction<AuthUser | null>>;
  completeOAuthLogin: (
    accessToken: string,
    refreshToken: string,
    nextUser: AuthUser,
  ) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // A session exists only if we have BOTH a user and an access token.
  const [user, setUser] = useState<AuthUser | null>(() =>
    tokenStorage.getAccessToken() ? tokenStorage.getUser() : null,
  );

  const [avatarUrl, setAvatarUrl] = useState<string | null>(() =>
    tokenStorage.getAvatar(),
  );

  const isAuthenticated = user !== null;

  const startSession = useCallback(
    (accessToken: string, refreshToken: string, nextUser: AuthUser) => {
      tokenStorage.setTokens(accessToken, refreshToken);
      tokenStorage.setUser(nextUser);
      queryClient.clear(); // never show a previous user's cached data
      setUser(nextUser);
    },
    [],
  );

  const endSession = useCallback(() => {
    tokenStorage.clearSession();
    tokenStorage.removeAvatar();
    queryClient.clear();
    setUser(null);
    setAvatarUrl(null);
  }, []);

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    if (!tokenStorage.getAccessToken()) return null;

    try {
      const res = await authService.getCurrentUser();
      if (!res?.data) return null;

      const fresh: AuthUser = {
        id: res.data.id,
        email: res.data.email,
        fullName: res.data.fullName,
        role: res.data.role,
        emailVerified: res.data.emailVerified,
        phone: res.data.phone,
      };

      tokenStorage.setUser(fresh);
      setUser(fresh);
      return fresh;
    } catch {
      // 401s are handled by the API client (refresh, or session-expired event).
      return null;
    }
  }, []);

  // Sync with the database once on app load.
  useEffect(() => {
    if (tokenStorage.getAccessToken()) void refreshUser();
  }, [refreshUser]);

  // The API client fires this when the refresh token is rejected.
  useEffect(() => {
    const onExpired = () => {
      endSession();
      toast.info("Session expired", {
        description: "Please sign in again.",
      });
    };

    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [endSession]);

  const login = useCallback<AuthContextType["login"]>(
    async (email, password) => {
      try {
        const { data } = await authService.login({ email, password });
        startSession(data.accessToken, data.refreshToken, data.user);

        return {
          success: true,
          emailVerified: data.user.emailVerified,
          user: data.user,
        };
      } catch (err) {
        toast.error("Login failed", {
          description: getErrorMessage(err, "Invalid email or password"),
        });

        return { success: false, emailVerified: false };
      }
    },
    [startSession],
  );

  const register = useCallback<AuthContextType["register"]>(
    async (fullName, email, password, role) => {
      try {
        const { data } = await authService.register({
          fullName,
          email,
          password,
          role,
        });

        startSession(data.accessToken, data.refreshToken, data.user);
        return true;
      } catch (err) {
        toast.error("Sign up failed", {
          description: getErrorMessage(err, "Registration failed"),
        });

        return false;
      }
    },
    [startSession],
  );

  const logout = useCallback(() => {
    void authService.logout();
    endSession();
    toast.info("Logged out successfully");
  }, [endSession]);

  // Avatar is stored locally for now. TODO(backend): persist via a profile-photo endpoint.
  const updateAvatar = useCallback((value: string) => {
    tokenStorage.setAvatar(value);
    setAvatarUrl(value);
    toast.success("Profile photo updated");
  }, []);

  const removeAvatar = useCallback(() => {
    tokenStorage.removeAvatar();
    setAvatarUrl(null);
    toast.info("Profile photo removed");
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      isAuthenticated,
      avatarUrl,
      updateAvatar,
      removeAvatar,
      login,
      register,
      logout,
      refreshUser,
      setUser,
      completeOAuthLogin: startSession,
    }),
    [
      user,
      isAuthenticated,
      avatarUrl,
      updateAvatar,
      removeAvatar,
      login,
      register,
      logout,
      refreshUser,
      startSession,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};
