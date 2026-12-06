import { API_BASE_URL, apiClient } from "@/services/apiClient";

interface MediaUrlEnvelope {
  data: {
    url: string;
  };
}

const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1\/?$/, "");

export function resolveMediaUrl(relativeOrFull: string): string {
  if (relativeOrFull.startsWith("http")) return relativeOrFull;
  return `${API_ORIGIN}${relativeOrFull}`;
}

export const mediaService = {
  avatarUrlFor(userId: number): string {
    return `${API_ORIGIN}/api/v1/public/media/avatar/${userId}`;
  },

  companyLogoUrlFor(companyId: number): string {
    return `${API_ORIGIN}/api/v1/public/media/company-logo/${companyId}`;
  },

  async uploadAvatar(file: File): Promise<string> {
    const form = new FormData();
    form.append("file", file);
    const res = await apiClient.post<MediaUrlEnvelope>("/media/avatar", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return resolveMediaUrl(res.data.data.url);
  },

  async deleteAvatar(): Promise<void> {
    await apiClient.delete("/media/avatar");
  },

  async uploadCompanyLogo(file: File): Promise<string> {
    const form = new FormData();
    form.append("file", file);
    const res = await apiClient.post<MediaUrlEnvelope>(
      "/media/company-logo",
      form,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return resolveMediaUrl(res.data.data.url);
  },
};
