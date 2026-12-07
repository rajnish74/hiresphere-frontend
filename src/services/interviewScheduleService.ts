import { apiClient } from "@/services/apiClient";
import type {
  InterviewDTO,
  ProposeInterviewPayload,
} from "@/types/interviewSchedule";

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export const interviewScheduleService = {
  async propose(
    applicationId: number,
    payload: ProposeInterviewPayload,
  ): Promise<InterviewDTO> {
    const res = await apiClient.post<ApiEnvelope<InterviewDTO>>(
      `/recruiter/applications/${applicationId}/interviews`,
      payload,
    );
    return res.data.data;
  },

  async listForRecruiter(applicationId: number): Promise<InterviewDTO[]> {
    const res = await apiClient.get<ApiEnvelope<InterviewDTO[]>>(
      `/recruiter/applications/${applicationId}/interviews`,
    );
    return res.data.data;
  },

  async completeByRecruiter(interviewId: number): Promise<InterviewDTO> {
    const res = await apiClient.post<ApiEnvelope<InterviewDTO>>(
      `/recruiter/interviews/${interviewId}/complete`,
    );
    return res.data.data;
  },

  async cancelByRecruiter(interviewId: number): Promise<InterviewDTO> {
    const res = await apiClient.post<ApiEnvelope<InterviewDTO>>(
      `/recruiter/interviews/${interviewId}/cancel`,
    );
    return res.data.data;
  },

  async listForCandidate(applicationId: number): Promise<InterviewDTO[]> {
    const res = await apiClient.get<ApiEnvelope<InterviewDTO[]>>(
      `/candidates/me/applications/${applicationId}/interviews`,
    );
    return res.data.data;
  },

  async confirmSlot(
    interviewId: number,
    slotId: number,
  ): Promise<InterviewDTO> {
    const res = await apiClient.post<ApiEnvelope<InterviewDTO>>(
      `/candidates/me/interviews/${interviewId}/confirm`,
      { slotId },
    );
    return res.data.data;
  },

  async downloadIcs(interviewId: number, roundTitle: string): Promise<void> {
    const res = await apiClient.get<Blob>(`/interviews/${interviewId}/ics`, {
      responseType: "blob",
    });
    const url = window.URL.createObjectURL(res.data);
    const a = document.createElement("a");
    const safeTitle = roundTitle.replace(/[^a-zA-Z0-9-_]+/g, "_");
    a.href = url;
    a.download = `HireSphere_${safeTitle}_${interviewId}.ics`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  async listAllForRecruiter(): Promise<InterviewDTO[]> {
    const res = await apiClient.get<ApiEnvelope<InterviewDTO[]>>(
      `/recruiter/interviews`,
    );
    return res.data.data;
  },

  async listAllForCandidate(): Promise<InterviewDTO[]> {
    const res = await apiClient.get<ApiEnvelope<InterviewDTO[]>>(
      `/candidates/me/interviews`,
    );
    return res.data.data;
  },
};
