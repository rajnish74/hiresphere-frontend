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

export interface CreateOrderResponse {
  orderId: string;
  amountPaise: number;
  currency: string;
  keyId: string;
  planCode: string;
  billingCycle: string;
  simulatedTestMode: boolean;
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
  ): Promise<CreateOrderResponse> {
    const res = await apiClient.post<{ data: CreateOrderResponse }>(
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
};
