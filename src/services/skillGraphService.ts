import { apiClient } from "@/services/apiClient";

export interface SkillNodeDto {
  id: number;
  slug: string;
  displayName: string;
  category: string;
  aliases: string[];
  description: string | null;
}

export interface SkillNeighborDto {
  slug: string;
  displayName: string;
  category: string;
  relationType: "IMPLIES" | "RELATED_TO" | "PREREQUISITE_OF" | string;
  weightPercent: number;
  direction: "OUTGOING" | "INCOMING" | string;
}

export interface SkillGraphExploreResponse {
  totalNodes: number;
  totalEdges: number;
  categories: string[];
  nodes: SkillNodeDto[];
  focusedNode: SkillNodeDto | null;
  neighbors: SkillNeighborDto[];
}

export interface SkillMatchItemDto {
  requiredSkill: string;
  canonicalName: string;
  category: string;
  matchType: "EXACT" | "ALIAS" | "INFERRED" | "MISSING";
  credit: number;
  matchedVia: string | null;
  explanation: string;
  bridgeHint: string | null;
}

export interface GraphSkillMatchResponse {
  naiveScore: number;
  graphScore: number;
  scoreLift: number;
  exactCount: number;
  inferredCount: number;
  missingCount: number;
  items: SkillMatchItemDto[];
  recommendedNextSkills: string[];
}

export const skillGraphService = {
  async explore(params?: {
    query?: string;
    category?: string;
    focusSlug?: string;
  }): Promise<SkillGraphExploreResponse> {
    const res = await apiClient.get<{ data: SkillGraphExploreResponse }>(
      "/public/skill-graph/explore",
      { params },
    );
    return res.data.data;
  },

  async analyze(
    candidateSkills: string[],
    requiredSkills: string[],
  ): Promise<GraphSkillMatchResponse> {
    const res = await apiClient.post<{ data: GraphSkillMatchResponse }>(
      "/skill-graph/analyze",
      { candidateSkills, requiredSkills },
    );
    return res.data.data;
  },

  async matchMeToJob(jobId: number): Promise<GraphSkillMatchResponse> {
    const res = await apiClient.get<{ data: GraphSkillMatchResponse }>(
      `/candidates/me/skill-graph/jobs/${jobId}`,
    );
    return res.data.data;
  },

  async matchCandidateForRecruiter(
    jobId: number,
    candidateUserId: number,
  ): Promise<GraphSkillMatchResponse> {
    const res = await apiClient.get<{ data: GraphSkillMatchResponse }>(
      `/recruiter/jobs/${jobId}/candidates/${candidateUserId}/skill-graph`,
    );
    return res.data.data;
  },
};
