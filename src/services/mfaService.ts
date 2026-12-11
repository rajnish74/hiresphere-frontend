import { apiClient } from "./apiClient";

export interface MfaStatus {
  enabled: boolean;
  enabledAt: string | null;
  remainingBackupCodes: number;
}

export interface MfaSetupData {
  secret: string;
  otpAuthUri: string;
}

export const mfaService = {
  getStatus: async (): Promise<MfaStatus> => {
    const res = await apiClient.get("/auth/mfa/status");
    return res.data.data;
  },

  setup: async (): Promise<MfaSetupData> => {
    const res = await apiClient.post("/auth/mfa/setup");
    return res.data.data;
  },

  enable: async (code: string): Promise<string[]> => {
    const res = await apiClient.post("/auth/mfa/enable", { code });
    return res.data.data.codes;
  },

  verifyLogin: async (challengeToken: string, code: string) => {
    const res = await apiClient.post("/auth/mfa/verify-login", {
      challengeToken,
      code,
    });
    return res.data;
  },

  disable: async (password: string, code: string) => {
    const res = await apiClient.post("/auth/mfa/disable", { password, code });
    return res.data;
  },

  regenerateBackupCodes: async (code: string): Promise<string[]> => {
    const res = await apiClient.post("/auth/mfa/backup-codes/regenerate", {
      code,
    });
    return res.data.data.codes;
  },
};
