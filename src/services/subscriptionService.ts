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
};
