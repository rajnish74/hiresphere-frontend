import { apiClient } from "@/services/apiClient";

export interface OfferFactorBreakdown {
  key: string;
  label: string;
  score: number;
  maxScore: number;
  status: "POSITIVE" | "NEUTRAL" | "RISK" | string;
  detail: string;
}

export interface OfferPredictionRequest {
  proposedCtcLpa?: number;
  workMode?: string;
  expiryDays?: number;
  includeAiPlaybook?: boolean;
}

export interface OfferPredictionResponse {
  applicationId: number;
  candidateName: string;
  jobTitle: string;
  acceptanceProbability: number;
  riskBand: "HIGH_CONFIDENCE" | "MODERATE" | "AT_RISK" | string;
  proposedCtcLpa: number;
  expectedSalaryLpa: number | null;
  jobBandMinLpa: number | null;
  jobBandMaxLpa: number | null;
  workMode: string;
  expiryDays: number;
  factors: OfferFactorBreakdown[];
  closingTips: string[];
  aiSource: string;
}

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export const offerPredictorService = {
  async predict(
    applicationId: number,
    payload?: OfferPredictionRequest,
  ): Promise<OfferPredictionResponse> {
    const res = await apiClient.post<ApiEnvelope<OfferPredictionResponse>>(
      `/recruiter/applications/${applicationId}/offer-prediction`,
      payload ?? {},
    );
    return res.data.data;
  },
};
