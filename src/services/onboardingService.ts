import { apiClient } from "./apiClient";

export type OnboardingStatus = "IN_PROGRESS" | "COMPLETED";
export type TaskCategory =
  | "DOCUMENTS"
  | "IT_SETUP"
  | "COMPLIANCE"
  | "ORIENTATION";
export type TaskOwner = "CANDIDATE" | "HR";
export type TaskReviewStatus =
  | "PENDING"
  | "SUBMITTED"
  | "VERIFIED"
  | "CHANGES_REQUESTED";

export interface OnboardingTask {
  id: number;
  planId: number;
  title: string;
  description: string | null;
  category: TaskCategory;
  ownerType: TaskOwner;
  dueDate: string | null;
  sortOrder: number;
  requiresAttachment: boolean;
  hasAttachment: boolean;
  attachmentFileName: string | null;
  reviewStatus: TaskReviewStatus;
  reviewNote: string | null;
  completed: boolean;
  overdue: boolean;
  completedAt: string | null;
  completionNote: string | null;
}

export interface OnboardingPlan {
  id: number;
  applicationId: number;
  companyId: number;
  candidateUserId: number;
  candidateName: string;
  jobTitle: string;
  companyName: string;
  status: OnboardingStatus;
  startDate: string | null;
  welcomeNote: string | null;
  totalTasks: number;
  completedTasks: number;
  progressPercent: number;
  createdAt: string;
  updatedAt: string;
  tasks: OnboardingTask[];
}

export interface HiredCandidateOnboardingRow {
  applicationId: number;
  candidateUserId: number;
  candidateName: string;
  jobTitle: string;
  hiredAt: string;
  offerJoiningDate: string | null;
  plan: OnboardingPlan | null;
}

export interface AddTaskPayload {
  title: string;
  description?: string;
  category: TaskCategory;
  ownerType: TaskOwner;
  dueDate?: string | null;
  requiresAttachment?: boolean;
}

interface Envelope<T> {
  data: T;
}

export const onboardingService = {
  async listCompanyHires(): Promise<HiredCandidateOnboardingRow[]> {
    const res = await apiClient.get<Envelope<HiredCandidateOnboardingRow[]>>(
      "/recruiter/onboarding",
    );
    return res.data.data;
  },

  async startOnboarding(
    applicationId: number,
    payload?: { startDate?: string | null; welcomeNote?: string },
  ): Promise<OnboardingPlan> {
    const res = await apiClient.post<Envelope<OnboardingPlan>>(
      `/recruiter/onboarding/applications/${applicationId}/start`,
      payload ?? {},
    );
    return res.data.data;
  },

  async updatePlan(
    planId: number,
    payload: { startDate?: string | null; welcomeNote?: string },
  ): Promise<OnboardingPlan> {
    const res = await apiClient.patch<Envelope<OnboardingPlan>>(
      `/recruiter/onboarding/${planId}`,
      payload,
    );
    return res.data.data;
  },

  async addTask(
    planId: number,
    payload: AddTaskPayload,
  ): Promise<OnboardingPlan> {
    const res = await apiClient.post<Envelope<OnboardingPlan>>(
      `/recruiter/onboarding/${planId}/tasks`,
      payload,
    );
    return res.data.data;
  },

  async deleteTask(planId: number, taskId: number): Promise<OnboardingPlan> {
    const res = await apiClient.delete<Envelope<OnboardingPlan>>(
      `/recruiter/onboarding/${planId}/tasks/${taskId}`,
    );
    return res.data.data;
  },

  async toggleTaskAsRecruiter(
    planId: number,
    taskId: number,
    completed: boolean,
    completionNote?: string,
  ): Promise<OnboardingPlan> {
    const res = await apiClient.patch<Envelope<OnboardingPlan>>(
      `/recruiter/onboarding/${planId}/tasks/${taskId}`,
      { completed, completionNote },
    );
    return res.data.data;
  },

  async reviewTask(
    planId: number,
    taskId: number,
    approved: boolean,
    reviewNote?: string,
  ): Promise<OnboardingPlan> {
    const res = await apiClient.post<Envelope<OnboardingPlan>>(
      `/recruiter/onboarding/${planId}/tasks/${taskId}/review`,
      { approved, reviewNote },
    );
    return res.data.data;
  },

  async listCandidatePlans(): Promise<OnboardingPlan[]> {
    const res = await apiClient.get<Envelope<OnboardingPlan[]>>(
      "/candidate/onboarding",
    );
    return res.data.data;
  },

  async toggleTaskAsCandidate(
    planId: number,
    taskId: number,
    completed: boolean,
    completionNote?: string,
  ): Promise<OnboardingPlan> {
    const res = await apiClient.patch<Envelope<OnboardingPlan>>(
      `/candidate/onboarding/${planId}/tasks/${taskId}`,
      { completed, completionNote },
    );
    return res.data.data;
  },

  async uploadTaskAttachment(
    planId: number,
    taskId: number,
    file: File,
  ): Promise<OnboardingPlan> {
    const form = new FormData();
    form.append("file", file);
    const res = await apiClient.post<Envelope<OnboardingPlan>>(
      `/candidate/onboarding/${planId}/tasks/${taskId}/attachment`,
      form,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return res.data.data;
  },

  async openTaskAttachment(
    role: "recruiter" | "candidate",
    planId: number,
    taskId: number,
  ): Promise<void> {
    const res = await apiClient.get(
      `/${role}/onboarding/${planId}/tasks/${taskId}/attachment`,
      {
        responseType: "blob",
      },
    );
    const url = URL.createObjectURL(res.data as Blob);
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  },
};
