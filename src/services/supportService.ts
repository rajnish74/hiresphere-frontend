import { apiClient } from "@/services/apiClient";

export interface SupportTicketDto {
  id: number;
  ticketCode: string;
  userId: number;
  userRole: string;
  userEmail: string;
  userName: string;
  category: string;
  priority: "LOW" | "NORMAL" | "HIGH" | "URGENT";
  subject: string;
  description: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  adminReply?: string | null;
  resolvedByEmail?: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string | null;
}

export interface AdminSupportOverview {
  openCount: number;
  inProgressCount: number;
  resolvedCount: number;
  tickets: SupportTicketDto[];
}

export interface CreateTicketPayload {
  category: string;
  priority: string;
  subject: string;
  description: string;
}

export const supportService = {
  createTicket: async (
    payload: CreateTicketPayload,
  ): Promise<SupportTicketDto> => {
    const res = await apiClient.post("/support/tickets", payload);
    return res.data.data;
  },
  listMyTickets: async (): Promise<SupportTicketDto[]> => {
    const res = await apiClient.get("/support/tickets/me");
    return res.data.data ?? [];
  },
  listAdminOverview: async (status = "ALL"): Promise<AdminSupportOverview> => {
    const res = await apiClient.get("/admin/support/tickets", {
      params: status === "ALL" ? undefined : { status },
    });
    return res.data.data;
  },
  adminReply: async (
    id: number,
    status: string,
    adminReply: string,
  ): Promise<SupportTicketDto> => {
    const res = await apiClient.patch(`/admin/support/tickets/${id}`, {
      status,
      adminReply,
    });
    return res.data.data;
  },
};
