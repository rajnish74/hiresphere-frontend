import { apiClient } from "@/services/apiClient";

export interface PlatformFlagItem {
  flagKey: string;
  label: string;
  description: string;
  enabled: boolean;
  payloadText: string | null;
  updatedBy: string | null;
  updatedAt: string;
}

export interface PublicPlatformConfig {
  aiMockInterview: boolean;
  aiResumeScan: boolean;
  aiJdGenerator: boolean;
  aiInterviewKit: boolean;
  maintenanceBannerEnabled: boolean;
  maintenanceBannerMessage: string | null;
}

export const platformFlagService = {
  async getPublicConfig(): Promise<PublicPlatformConfig> {
    const res = await apiClient.get("/public/platform-config");
    return (res.data?.data ?? res.data) as PublicPlatformConfig;
  },

  async listAdminFlags(): Promise<PlatformFlagItem[]> {
    const res = await apiClient.get("/admin/platform-flags");
    const body = res.data?.data ?? res.data;
    return (body?.flags ?? []) as PlatformFlagItem[];
  },

  async updateFlag(
    flagKey: string,
    payload: { enabled?: boolean; payloadText?: string },
  ): Promise<PlatformFlagItem> {
    const res = await apiClient.patch(
      `/admin/platform-flags/${flagKey}`,
      payload,
    );
    return (res.data?.data ?? res.data) as PlatformFlagItem;
  },
};
