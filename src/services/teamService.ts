import { apiClient } from "@/services/apiClient";

export type CompanyMemberRole = "OWNER" | "HIRING_MANAGER" | "INTERVIEWER";

export interface TeamMemberItem {
  id: number;
  email: string;
  fullName: string;
  role: CompanyMemberRole;
  status: "PENDING" | "ACTIVE";
  createdAt: string;
  acceptedAt: string | null;
}

export interface TeamSummary {
  companyId: number;
  companyName: string;
  myRole: CompanyMemberRole;
  members: TeamMemberItem[];
}

export const teamService = {
  async getTeam(): Promise<TeamSummary> {
    const res = await apiClient.get("/recruiter/team");
    return (res.data?.data ?? res.data) as TeamSummary;
  },

  async invite(
    email: string,
    role: "HIRING_MANAGER" | "INTERVIEWER",
  ): Promise<TeamMemberItem> {
    const res = await apiClient.post("/recruiter/team/invite", { email, role });
    return (res.data?.data ?? res.data) as TeamMemberItem;
  },

  async acceptInvite(token: string): Promise<TeamSummary> {
    const res = await apiClient.post("/recruiter/team/accept-invite", {
      token,
    });
    return (res.data?.data ?? res.data) as TeamSummary;
  },

  async updateRole(
    memberId: number,
    role: "HIRING_MANAGER" | "INTERVIEWER",
  ): Promise<TeamMemberItem> {
    const res = await apiClient.patch(`/recruiter/team/${memberId}/role`, {
      role,
    });
    return (res.data?.data ?? res.data) as TeamMemberItem;
  },

  async remove(memberId: number): Promise<void> {
    await apiClient.delete(`/recruiter/team/${memberId}`);
  },
};
