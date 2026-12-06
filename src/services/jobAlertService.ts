import { apiClient } from "@/services/apiClient";

export interface JobAlertItem {
  id: number;
  alertName: string;
  keywords: string | null;
  location: string | null;
  workMode: string | null;
  minSalaryAnnual: number | null;
  emailEnabled: boolean;
  active: boolean;
  matchCount: number;
  lastMatchedAt: string | null;
  createdAt: string;
}

export interface CreateJobAlertPayload {
  alertName: string;
  keywords?: string;
  location?: string;
  workMode?: string;
  minSalaryAnnual?: number;
  emailEnabled?: boolean;
}

export const jobAlertService = {
  async list(): Promise<JobAlertItem[]> {
    const res = await apiClient.get("/candidate/job-alerts");
    const body = res.data?.data ?? res.data;
    return (body?.alerts ?? []) as JobAlertItem[];
  },

  async create(payload: CreateJobAlertPayload): Promise<JobAlertItem> {
    const res = await apiClient.post("/candidate/job-alerts", payload);
    return (res.data?.data ?? res.data) as JobAlertItem;
  },

  async toggle(alertId: number): Promise<JobAlertItem> {
    const res = await apiClient.patch(
      `/candidate/job-alerts/${alertId}/toggle`,
    );
    return (res.data?.data ?? res.data) as JobAlertItem;
  },

  async remove(alertId: number): Promise<void> {
    await apiClient.delete(`/candidate/job-alerts/${alertId}`);
  },
};
