import { apiClient } from "./apiClient";

export interface ReferralItem {
  id: number;
  jobId: number;
  jobTitle: string;
  companyName: string;
  candidateName: string;
  candidateEmail: string;
  note?: string | null;
  referralCode: string;
  status: "INVITED" | "CLAIMED" | "HIRED";
  createdAt: string;
  claimedAt?: string | null;
}

export interface ReferralDashboard {
  total: number;
  invited: number;
  claimed: number;
  hired: number;
  items: ReferralItem[];
}

export interface ClaimReferralResult {
  jobId: number;
  jobTitle: string;
  companyName: string;
  referralCode: string;
}

export const referralService = {
  getMine: async (): Promise<ReferralDashboard> => {
    const res = await apiClient.get("/referrals/me");
    return res.data?.data ?? res.data;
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

  claim: async (referralCode: string): Promise<ClaimReferralResult> => {
    const res = await apiClient.post("/referrals/claim", { referralCode });
    return res.data?.data ?? res.data;
  },
};
