import { apiClient } from "@/services/apiClient";
import type { AuthUser } from "@/context/AuthContext";

export type OAuthProvider = "google" | "github";

export interface OAuthProvidersStatus {
  google: boolean;
  github: boolean;
}

export interface OAuthExchangeData {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: AuthUser;
}

export const oauthService = {
  async getProviders(): Promise<OAuthProvidersStatus> {
    const res = await apiClient.get("/auth/oauth/providers");
    const body = res.data?.data ?? res.data;
    return {
      google: Boolean(body?.google),
      github: Boolean(body?.github),
    };
  },

  async getAuthorizeUrl(
    provider: OAuthProvider,
    role: "CANDIDATE" | "RECRUITER" = "CANDIDATE",
  ): Promise<string> {
    const res = await apiClient.get(`/auth/oauth/authorize/${provider}`, {
      params: { role },
    });
    const body = res.data?.data ?? res.data;
    return body?.authorizationUrl as string;
  },

  async exchangeCode(
    provider: OAuthProvider,
    code: string,
    state: string,
  ): Promise<OAuthExchangeData> {
    const res = await apiClient.post("/auth/oauth/exchange", {
      provider,
      code,
      state,
    });
    return (res.data?.data ?? res.data) as OAuthExchangeData;
  },
};
