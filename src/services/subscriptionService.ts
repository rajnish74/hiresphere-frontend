import { apiClient } from "@/services/apiClient";

export interface PlanOptionDto {
  code: "FREE" | "PRO" | "ENTERPRISE" | string;
  displayName: string;
  tagline: string;
  monthlyPriceInr: number;
  yearlyMonthlyPriceInr: number;
  maxActiveJobs: number;
  maxTeamSeats: number;
  maxMonthlyAiCredits: number;
  features: string[];
}

export interface SubscriptionEventDto {
  id: number;
  fromPlan: string | null;
  toPlan: string;
  billingCycle: string;
  amountInr: number;
  note: string | null;
  createdAt: string;
}

export interface SubscriptionOverviewDto {
  companyId: number;
  companyName: string;
  planCode: string;
  planName: string;
  status: string;
  billingCycle: "MONTHLY" | "YEARLY" | string;
  priceInr: number;
  testMode: boolean;
  maxActiveJobs: number;
  maxTeamSeats: number;
  maxMonthlyAiCredits: number;
  activeJobsUsed: number;
  totalApplicationsCount: number;
  interviewsScheduledCount: number;
  renewsAt: string | null;
  updatedAt: string;
  plans: PlanOptionDto[];
  history: SubscriptionEventDto[];
}

export interface CreateOrderResponseDto {
  orderId: string;
  amountPaise: number;
  currency: string;
  keyId: string;
  planCode: string;
  billingCycle: string;
  simulatedTestMode: boolean;
  alreadyCovered?: boolean;
  creditAppliedPaise?: number;
}

export type CreateOrderResponse = CreateOrderResponseDto;

export interface PaymentLedgerItemDto {
  id: number;
  invoiceNumber: string;
  companyId: number;
  companyName: string;
  planCode: string;
  billingCycle: string;
  amountInr: number;
  currency: string;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  status: "CREATED" | "PAID" | "FAILED" | string;
  createdAt: string;
  paidAt: string | null;
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const subscriptionService = {
  async getOverview(): Promise<SubscriptionOverviewDto> {
    const res = await apiClient.get<{ data: SubscriptionOverviewDto }>(
      "/recruiter/subscription",
    );
    return res.data.data;
  },

  async changePlan(
    planCode: string,
    billingCycle: "MONTHLY" | "YEARLY",
  ): Promise<SubscriptionOverviewDto> {
    const res = await apiClient.post<{ data: SubscriptionOverviewDto }>(
      "/recruiter/subscription/change",
      { planCode, billingCycle },
    );
    return res.data.data;
  },

  async createOrder(
    planCode: string,
    billingCycle: "MONTHLY" | "YEARLY",
    idempotencyKey: string,
  ): Promise<CreateOrderResponseDto> {
    const res = await apiClient.post<{ data: CreateOrderResponseDto }>(
      "/recruiter/subscription/orders",
      { planCode, billingCycle },
      { headers: { "Idempotency-Key": idempotencyKey } },
    );
    return res.data.data;
  },

  async verifyPayment(payload: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }): Promise<SubscriptionOverviewDto> {
    const res = await apiClient.post<{ data: SubscriptionOverviewDto }>(
      "/recruiter/subscription/verify",
      payload,
    );
    return res.data.data;
  },

  async failPayment(
    razorpayOrderId: string,
    reason?: string,
  ): Promise<PaymentLedgerItemDto> {
    const res = await apiClient.post<{ data: PaymentLedgerItemDto }>(
      "/recruiter/subscription/fail",
      { razorpayOrderId, reason: reason ?? "Payment failed in checkout" },
    );
    return res.data.data;
  },

  async listPayments(): Promise<PaymentLedgerItemDto[]> {
    const res = await apiClient.get<{ data: PaymentLedgerItemDto[] }>(
      "/recruiter/subscription/payments",
    );
    return res.data.data;
  },

  async downloadInvoicePdf(
    paymentId: number,
    invoiceNumber: string,
  ): Promise<void> {
    const res = await apiClient.get<Blob>(
      `/recruiter/subscription/invoices/${paymentId}/pdf`,
      { responseType: "blob" },
    );
    triggerBlobDownload(res.data, `${invoiceNumber}.pdf`);
  },

  async fetchInvoicePdfUrl(paymentId: number): Promise<string> {
    const res = await apiClient.get<Blob>(
      `/recruiter/subscription/invoices/${paymentId}/pdf`,
      { responseType: "blob" },
    );
    return URL.createObjectURL(
      new Blob([res.data], { type: "application/pdf" }),
    );
  },
};
