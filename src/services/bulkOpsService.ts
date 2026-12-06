import { apiClient } from "@/services/apiClient";

export interface EmailTemplateItem {
  id: number;
  name: string;
  subject: string;
  body: string;
  category: string;
  updatedAt: string;
}

export const bulkOpsService = {
  async listTemplates(): Promise<EmailTemplateItem[]> {
    const res = await apiClient.get("/recruiter/bulk/templates");
    const body = res.data?.data ?? res.data;
    return (body?.templates ?? []) as EmailTemplateItem[];
  },

  async createTemplate(payload: {
    name: string;
    subject: string;
    body: string;
    category?: string;
  }): Promise<EmailTemplateItem> {
    const res = await apiClient.post("/recruiter/bulk/templates", payload);
    return (res.data?.data ?? res.data) as EmailTemplateItem;
  },

  async deleteTemplate(templateId: number): Promise<void> {
    await apiClient.delete(`/recruiter/bulk/templates/${templateId}`);
  },

  async bulkMoveStage(
    applicationIds: number[],
    targetStatus: string,
    note?: string,
  ): Promise<{ updatedCount: number; skippedCount: number }> {
    const res = await apiClient.post("/recruiter/bulk/move-stage", {
      applicationIds,
      targetStatus,
      note,
    });
    return (res.data?.data ?? res.data) as {
      updatedCount: number;
      skippedCount: number;
    };
  },

  async bulkSendEmail(
    applicationIds: number[],
    subject: string,
    body: string,
  ): Promise<{ sentCount: number; skippedCount: number }> {
    const res = await apiClient.post("/recruiter/bulk/send-email", {
      applicationIds,
      subject,
      body,
    });
    return (res.data?.data ?? res.data) as {
      sentCount: number;
      skippedCount: number;
    };
  },
};
