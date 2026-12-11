import { apiClient } from "./apiClient";

export type CoverLetterTone = "PROFESSIONAL" | "CONCISE" | "ENTHUSIASTIC";

export interface BulletSuggestion {
  section: string;
  originalHint: string;
  tailoredBullet: string;
}

export interface TailoredApplicationResult {
  jobTitle: string;
  companyName: string;
  tone: CoverLetterTone;
  coverLetter: string;
  tailoredHeadline: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  bulletRewrites: BulletSuggestion[];
}

export const applicationAiService = {
  tailorForJob: async (
    jobId: number,
    tone: CoverLetterTone,
  ): Promise<TailoredApplicationResult> => {
    const res = await apiClient.post("/candidates/me/ai/tailor-application", {
      jobId,
      tone,
      consent: true,
    });
    const raw = res.data?.data ?? res.data ?? {};
    return {
      ...raw,
      matchedKeywords: Array.isArray(raw.matchedKeywords)
        ? raw.matchedKeywords
        : [],
      missingKeywords: Array.isArray(raw.missingKeywords)
        ? raw.missingKeywords
        : [],
      bulletRewrites: Array.isArray(raw.bulletRewrites)
        ? raw.bulletRewrites
        : [],
    };
  },
};
