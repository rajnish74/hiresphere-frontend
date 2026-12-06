import { apiClient } from "@/services/apiClient";

export type OfferStatus = "SENT" | "ACCEPTED" | "DECLINED" | "REVOKED";

export interface JobOffer {
  id: number;
  applicationId: number;
  jobTitle: string;
  companyName: string;
  candidateName: string;
  offeredCtc: string;
  joiningDate: string;
  workLocation: string;
  employmentType: string;
  expiresAt: string;
  termsNotes: string | null;
  status: OfferStatus;
  expired: boolean;
  signedName: string | null;
  respondedAt: string | null;
  declineReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SendOfferPayload {
  offeredCtc: string;
  joiningDate: string;
  workLocation: string;
  employmentType: string;
  expiresAt: string;
  termsNotes?: string;
}

export const offerService = {
  async getForRecruiter(applicationId: number): Promise<JobOffer | null> {
    const res = await apiClient.get(
      `/recruiter/applications/${applicationId}/offer`,
    );
    return (res.data?.data ?? null) as JobOffer | null;
  },

  async sendOrRevise(
    applicationId: number,
    payload: SendOfferPayload,
  ): Promise<JobOffer> {
    const res = await apiClient.post(
      `/recruiter/applications/${applicationId}/offer`,
      payload,
    );
    return (res.data?.data ?? res.data) as JobOffer;
  },

  async revoke(applicationId: number): Promise<JobOffer> {
    const res = await apiClient.post(
      `/recruiter/applications/${applicationId}/offer/revoke`,
    );
    return (res.data?.data ?? res.data) as JobOffer;
  },

  async getForCandidate(applicationId: number): Promise<JobOffer | null> {
    const res = await apiClient.get(
      `/candidate/applications/${applicationId}/offer`,
    );
    return (res.data?.data ?? null) as JobOffer | null;
  },

  async accept(applicationId: number, signedName: string): Promise<JobOffer> {
    const res = await apiClient.post(
      `/candidate/applications/${applicationId}/offer/accept`,
      { signedName },
    );
    return (res.data?.data ?? res.data) as JobOffer;
  },

  async decline(applicationId: number, reason?: string): Promise<JobOffer> {
    const res = await apiClient.post(
      `/candidate/applications/${applicationId}/offer/decline`,
      { reason },
    );
    return (res.data?.data ?? res.data) as JobOffer;
  },

  async downloadPdf(
    role: "recruiter" | "candidate",
    applicationId: number,
  ): Promise<void> {
    const res = await apiClient.get(
      `/${role}/applications/${applicationId}/offer/pdf`,
      {
        responseType: "blob",
      },
    );
    const blob = new Blob([res.data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `HireSphere-Offer-Letter-${applicationId}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
