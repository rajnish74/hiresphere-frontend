import { apiClient } from "./apiClient";
import { tokenStorage } from "@/lib/storage";

export const authService = {
  // GET /api/v1/users/me
  getCurrentUser: async () => {
    const res = await apiClient.get("/users/me");
    return res.data;
  },

  // POST /api/v1/auth/login
  login: async (credentials: { email: string; password: string }) => {
    const res = await apiClient.post("/auth/login", credentials);
    return res.data;
  },

  // POST /api/v1/auth/register
  register: async (data: {
    fullName: string;
    email: string;
    password: string;
    role: "CANDIDATE" | "RECRUITER";
  }) => {
    const res = await apiClient.post("/auth/register", data);
    return res.data;
  },

  // POST /api/v1/auth/verify-email
  verifyEmail: async (token: string) => {
    const res = await apiClient.post("/auth/verify-email", { token });
    return res.data;
  },

  // POST /api/v1/auth/resend-verification
  resendVerification: async () => {
    const res = await apiClient.post("/auth/resend-verification");
    return res.data;
  },

  // POST /api/v1/auth/forgot-password (Sends reset link/token to user's email)
  forgotPassword: async (email: string) => {
    const res = await apiClient.post("/auth/forgot-password", { email });
    return res.data;
  },

  // POST /api/v1/auth/reset-password (Consumes token and sets new password)
  resetPassword: async (token: string, newPassword: string) => {
    const res = await apiClient.post("/auth/reset-password", {
      token,
      newPassword,
    });
    return res.data;
  },

  // POST /api/v1/auth/change-password
  changePassword: async (data: {
    currentPassword: string;
    newPassword: string;
  }) => {
    const res = await apiClient.post("/auth/change-password", data);
    return res.data;
  },

  // POST /api/v1/auth/logout (revokes the refresh token server-side, then clears local session)
  logout: async () => {
    const refreshToken = tokenStorage.getRefreshToken();
    tokenStorage.clearSession();
    if (refreshToken) {
      try {
        await apiClient.post("/auth/logout", { refreshToken });
      } catch {
        // Local session is already cleared; server revoke is best-effort.
      }
    }
  },
};
