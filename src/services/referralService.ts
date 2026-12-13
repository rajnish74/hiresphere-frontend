import { apiClient } from "./apiClient";

export type ReferralStatus = "INVITED" | "CLAIMED" | "HIRED";

export interface ReferralItem {
  id: number;
  jobId: number;
  jobTitle: string;
  companyName: string;
  candidateName: string;
  candidateEmail: string;
  note?: string | null;
  referralCode: string;
  status: ReferralStatus;
  createdAt: string;
  claimedAt?: string | null;
}

export interface CompanyReferralItem {
  id: number;
  jobId: number;
  jobTitle: string;
  referrerName: string;
  referrerEmail: string;
  candidateName: string;
  candidateEmail: string;
  note?: string | null;
  referralCode: string;
  status: ReferralStatus;
  createdAt: string;
  claimedAt?: string | null;
}

export interface ClaimReferralResult {
  jobId: number;
  jobTitle: string;
  companyName: string;
  referralCode: string;
}

export const referralService = {
  getCompanyReferrals: async (): Promise<CompanyReferralItem[]> => {
    const res = await apiClient.get("/referrals/company");
    const data = res.data?.data ?? res.data;
    return Array.isArray(data) ? data : [];
  },

  create: async (payload: {
    jobId: number;
    candidateName: string;
    candidateEmail: string;
    note?: string;
  }): Promise<ReferralItem> => {
    const res = await apiClient.post("/referrals", payload);
    return res.data?.data ?? res.data;
  },

  markHired: async (id: number): Promise<CompanyReferralItem> => {
    const res = await apiClient.patch(`/referrals/${id}/hire`);
    return res.data?.data ?? res.data;
  },

  claim: async (referralCode: string): Promise<ClaimReferralResult> => {
    const res = await apiClient.post("/referrals/claim", { referralCode });
    return res.data?.data ?? res.data;
  },
};
