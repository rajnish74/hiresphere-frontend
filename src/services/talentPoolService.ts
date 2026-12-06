import { apiClient } from "@/services/apiClient";

export interface TalentInviteItem {
  id: number;
  jobId: number;
  jobTitle: string;
  message: string | null;
  createdAt: string;
}

export interface CandidateTalentPool {
  candidateUserId: number;
  tags: string[];
  invites: TalentInviteItem[];
}

export const talentPoolService = {
  async get(candidateUserId: number): Promise<CandidateTalentPool> {
    const res = await apiClient.get(
      `/recruiter/talent-pool/${candidateUserId}`,
    );
    return (res.data?.data ?? res.data) as CandidateTalentPool;
  },

  async addTag(
    candidateUserId: number,
    tagLabel: string,
  ): Promise<CandidateTalentPool> {
    const res = await apiClient.post(
      `/recruiter/talent-pool/${candidateUserId}/tags`,
      {
        tagLabel,
      },
    );
    return (res.data?.data ?? res.data) as CandidateTalentPool;
  },

  async removeTag(
    candidateUserId: number,
    tagLabel: string,
  ): Promise<CandidateTalentPool> {
    const res = await apiClient.delete(
      `/recruiter/talent-pool/${candidateUserId}/tags`,
      {
        params: { tagLabel },
      },
    );
    return (res.data?.data ?? res.data) as CandidateTalentPool;
  },

  async sendInvite(
    candidateUserId: number,
    jobId: number,
    message?: string,
  ): Promise<TalentInviteItem> {
    const res = await apiClient.post(
      `/recruiter/talent-pool/${candidateUserId}/invite`,
      {
        jobId,
        message,
      },
    );
    return (res.data?.data ?? res.data) as TalentInviteItem;
  },
};
