import { apiClient } from "@/services/apiClient";

export interface GithubRepoItem {
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  htmlUrl: string;
}

export interface GithubProfile {
  userId: number;
  username: string;
  profileUrl: string;
  avatarUrl: string | null;
  bio: string | null;
  publicRepos: number;
  followers: number;
  totalStars: number;
  topLanguages: string[];
  topRepos: GithubRepoItem[];
  syncedAt: string;
}

export const githubService = {
  async getMine(): Promise<GithubProfile | null> {
    const res = await apiClient.get("/candidates/me/github");
    return (res.data?.data ?? null) as GithubProfile | null;
  },

  async syncMine(username: string): Promise<GithubProfile> {
    const res = await apiClient.post("/candidates/me/github/sync", {
      username,
    });
    return (res.data?.data ?? res.data) as GithubProfile;
  },

  async disconnectMine(): Promise<void> {
    await apiClient.delete("/candidates/me/github");
  },

  async getForCandidate(
    candidateUserId: number,
  ): Promise<GithubProfile | null> {
    const res = await apiClient.get(`/candidates/${candidateUserId}/github`);
    return (res.data?.data ?? null) as GithubProfile | null;
  },
};
