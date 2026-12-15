import { apiClient } from "./apiClient";

export type ReviewerBadge =
  | "VERIFIED_HIRE"
  | "VERIFIED_APPLICANT"
  | "COMMUNITY";
export type AccentColor =
  | "indigo"
  | "emerald"
  | "violet"
  | "rose"
  | "amber"
  | "slate";

export interface CareerPage {
  id: number;
  companyId: number;
  companyName: string;
  industry: string | null;
  location: string | null;
  website: string | null;
  verified: boolean;
  slug: string;
  tagline: string | null;
  accentColor: AccentColor;
  cultureSummary: string | null;
  perks: string[];
  techStack: string[];
  hiringSteps: string[];
  published: boolean;
  updatedAt: string;
}

export interface UpdateCareerPagePayload {
  slug: string;
  tagline: string;
  accentColor: AccentColor;
  cultureSummary: string;
  perks: string[];
  techStack: string[];
  hiringSteps: string[];
  published: boolean;
}

export interface AiCareerPageDraft {
  tagline: string;
  cultureSummary: string;
  perks: string[];
  techStack: string[];
  hiringSteps: string[];
}

export interface PublicCareerJob {
  id: number;
  title: string;
  location: string | null;
  jobType: string | null;
  workMode: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  currency: string | null;
  salaryPeriod: string | null;
  publishedAt: string | null;
}

export interface CompanyReview {
  id: number;
  companyId: number;
  authorName: string;
  anonymous: boolean;
  mine: boolean;
  roleTitle: string | null;
  reviewerBadge: ReviewerBadge;
  overallRating: number;
  interviewRating: number;
  cultureRating: number;
  compensationRating: number;
  recommendsCompany: boolean;
  headline: string;
  pros: string;
  cons: string;
  recruiterReply: string | null;
  recruiterRepliedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewSummary {
  totalReviews: number;
  averageOverall: number;
  averageInterview: number;
  averageCulture: number;
  averageCompensation: number;
  recommendPercent: number;
}

export interface UpsertReviewPayload {
  anonymous: boolean;
  roleTitle?: string;
  overallRating: number;
  interviewRating: number;
  cultureRating: number;
  compensationRating: number;
  recommendsCompany: boolean;
  headline: string;
  pros: string;
  cons: string;
}

export interface PublicCareerPageData {
  page: CareerPage;
  openJobs: PublicCareerJob[];
  reviewSummary: ReviewSummary;
  reviews: CompanyReview[];
}

interface Envelope<T> {
  data: T;
}

export const brandService = {
  async getRecruiterCareerPage(): Promise<CareerPage> {
    const res = await apiClient.get<Envelope<CareerPage>>(
      "/recruiter/career-page",
    );
    return res.data.data;
  },

  async saveRecruiterCareerPage(
    payload: UpdateCareerPagePayload,
  ): Promise<CareerPage> {
    const res = await apiClient.put<Envelope<CareerPage>>(
      "/recruiter/career-page",
      payload,
    );
    return res.data.data;
  },

  async generateAiDraft(): Promise<AiCareerPageDraft> {
    const res = await apiClient.post<Envelope<AiCareerPageDraft>>(
      "/recruiter/career-page/ai-draft",
    );
    return res.data.data;
  },

  async listRecruiterReviews(): Promise<CompanyReview[]> {
    const res =
      await apiClient.get<Envelope<CompanyReview[]>>("/recruiter/reviews");
    return res.data.data;
  },

  async replyToReview(reviewId: number, reply: string): Promise<CompanyReview> {
    const res = await apiClient.post<Envelope<CompanyReview>>(
      `/recruiter/reviews/${reviewId}/reply`,
      { reply },
    );
    return res.data.data;
  },

  async getPublicCareerPage(slug: string): Promise<PublicCareerPageData> {
    const res = await apiClient.get<Envelope<PublicCareerPageData>>(
      `/public/careers/${encodeURIComponent(slug)}`,
    );
    return res.data.data;
  },

  async getCompanyCareerSlug(companyId: number): Promise<string | null> {
    const res = await apiClient.get<Envelope<{ slug: string | null }>>(
      `/public/careers/company/${companyId}/slug`,
    );
    return res.data.data.slug;
  },

  async upsertCandidateReview(
    companyId: number,
    payload: UpsertReviewPayload,
  ): Promise<CompanyReview> {
    const res = await apiClient.post<Envelope<CompanyReview>>(
      `/candidate/companies/${companyId}/reviews`,
      payload,
    );
    return res.data.data;
  },

  async deleteCandidateReview(companyId: number): Promise<void> {
    await apiClient.delete(`/candidate/companies/${companyId}/reviews`);
  },
};
