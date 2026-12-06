import { apiClient } from "@/services/apiClient";
import type { ResumeAtsScanResponse } from "@/types/resumeAts";

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export const resumeAtsService = {
  async scanProfile(
    targetJobId: number | null,
    consent: boolean,
  ): Promise<ResumeAtsScanResponse> {
    const res = await apiClient.post<ApiEnvelope<ResumeAtsScanResponse>>(
      "/candidates/me/resume-ats/scan-profile",
      null,
      {
        params: {
          consent,
          ...(targetJobId ? { targetJobId } : {}),
        },
      },
    );
    return res.data.data;
  },

  async scanUpload(
    file: File,
    targetJobId: number | null,
    consent: boolean,
  ): Promise<ResumeAtsScanResponse> {
    const form = new FormData();
    form.append("file", file);
    const res = await apiClient.post<ApiEnvelope<ResumeAtsScanResponse>>(
      "/candidates/me/resume-ats/scan-upload",
      form,
      {
        headers: { "Content-Type": "multipart/form-data" },
        params: {
          consent,
          ...(targetJobId ? { targetJobId } : {}),
        },
      },
    );
    return res.data.data;
  },
};
