import { apiClient } from "./apiClient";

export type WebhookEventType =
  | "APPLICATION_SUBMITTED"
  | "APPLICATION_STAGE_CHANGED"
  | "INTERVIEW_SCHEDULED"
  | "OFFER_SENT"
  | "OFFER_ACCEPTED"
  | "OFFER_DECLINED"
  | "PING";

export interface WebhookEndpoint {
  id: number;
  url: string;
  description: string | null;
  events: string[];
  active: boolean;
  secretPreview: string;
  signingSecret: string | null;
  createdAt: string;
}

export interface WebhookDelivery {
  id: number;
  endpointId: number;
  eventType: string;
  status: "PENDING" | "SUCCESS" | "RETRYING" | "FAILED";
  httpStatus: number | null;
  errorMessage: string | null;
  attemptCount: number;
  nextRetryAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
}

export const webhookService = {
  list: async (): Promise<WebhookEndpoint[]> => {
    const res = await apiClient.get("/recruiter/webhooks");
    return res.data.data;
  },

  create: async (payload: {
    url: string;
    description?: string;
    events: WebhookEventType[];
  }): Promise<WebhookEndpoint> => {
    const res = await apiClient.post("/recruiter/webhooks", payload);
    return res.data.data;
  },

  toggle: async (id: number): Promise<WebhookEndpoint> => {
    const res = await apiClient.patch(`/recruiter/webhooks/${id}/toggle`);
    return res.data.data;
  },

  remove: async (id: number): Promise<void> => {
    await apiClient.delete(`/recruiter/webhooks/${id}`);
  },

  sendTest: async (id: number): Promise<WebhookDelivery> => {
    const res = await apiClient.post(`/recruiter/webhooks/${id}/test`);
    return res.data.data;
  },

  deliveries: async (id: number): Promise<WebhookDelivery[]> => {
    const res = await apiClient.get(`/recruiter/webhooks/${id}/deliveries`);
    return res.data.data;
  },

  retryDelivery: async (deliveryId: number): Promise<WebhookDelivery> => {
    const res = await apiClient.post(
      `/recruiter/webhooks/deliveries/${deliveryId}/retry`,
    );
    return res.data.data;
  },
};
