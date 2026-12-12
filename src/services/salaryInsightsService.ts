import { apiClient } from "./apiClient";

export interface SalarySummary {
  sampleSize: number;
  minAnnual: number;
  p25Annual: number;
  medianAnnual: number;
  p75Annual: number;
  maxAnnual: number;
  currency: string;
}

export interface SalaryBucket {
  label: string;
  jobCount: number;
  medianAnnual: number;
}

export interface SalaryInsightsResponse {
  summary: SalarySummary;
  byLocation: SalaryBucket[];
  byWorkMode: SalaryBucket[];
  byExperience: SalaryBucket[];
  topPayingSkills: SalaryBucket[];
}

export interface SalaryFilterParams {
  q?: string;
  location?: string;
  workMode?: string;
  minExp?: number;
  maxExp?: number;
}

export const formatLpa = (annualInr: number): string => {
  if (!annualInr || annualInr <= 0) return "₹0";
  const lpa = annualInr / 100_000;
  return `₹${lpa >= 10 ? lpa.toFixed(1) : lpa.toFixed(2)} LPA`;
};

export const salaryInsightsService = {
  getInsights: async (
    params: SalaryFilterParams,
  ): Promise<SalaryInsightsResponse> => {
    const res = await apiClient.get("/public/salary-insights", { params });
    return res.data?.data ?? res.data;
  },
};
