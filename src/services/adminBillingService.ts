import { apiClient } from "@/services/apiClient";
import type { PaymentLedgerItemDto } from "@/services/subscriptionService";

export interface AdminBillingSummaryDto {
  totalRevenueInr: number;
  paidPaymentsCount: number;
  pendingPaymentsCount: number;
  failedPaymentsCount: number;
  totalCompanies: number;
  freePlanCount: number;
  proPlanCount: number;
  enterprisePlanCount: number;
  estimatedMrrInr: number;
}

export interface AdminCompanySubscriptionRowDto {
  companyId: number;
  companyName: string;
  ownerEmail: string;
  planCode: string;
  status: string;
  billingCycle: string;
  priceInr: number;
  renewsAt: string | null;
  updatedAt: string;
}

export interface PageDto<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export const adminBillingService = {
  async getSummary(): Promise<AdminBillingSummaryDto> {
    const res = await apiClient.get<{ data: AdminBillingSummaryDto }>(
      "/admin/billing/summary",
    );
    return res.data.data;
  },

  async listSubscriptions(): Promise<AdminCompanySubscriptionRowDto[]> {
    const res = await apiClient.get<{ data: AdminCompanySubscriptionRowDto[] }>(
      "/admin/billing/subscriptions",
    );
    return res.data.data;
  },

  async listPayments(
    status = "ALL",
    page = 0,
    size = 20,
  ): Promise<PageDto<PaymentLedgerItemDto>> {
    const res = await apiClient.get<{ data: PageDto<PaymentLedgerItemDto> }>(
      "/admin/billing/payments",
      { params: { status, page, size } },
    );
    return res.data.data;
  },

  async downloadInvoicePdf(
    paymentId: number,
    invoiceNumber: string,
  ): Promise<void> {
    const res = await apiClient.get<Blob>(
      `/admin/billing/invoices/${paymentId}/pdf`,
      { responseType: "blob" },
    );
    const url = URL.createObjectURL(res.data);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${invoiceNumber}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },

  async fetchInvoicePdfUrl(paymentId: number): Promise<string> {
    const res = await apiClient.get<Blob>(
      `/admin/billing/invoices/${paymentId}/pdf`,
      { responseType: "blob" },
    );
    return URL.createObjectURL(
      new Blob([res.data], { type: "application/pdf" }),
    );
  },
};
