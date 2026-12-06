import { API_BASE_URL, apiClient } from "@/services/apiClient";

export interface RoomTicketDTO {
  ticket: string;
  interviewId: number;
  roundTitle: string;
  jobTitle: string;
  candidateName: string;
  myRole: "RECRUITER" | "CANDIDATE" | string;
  initiator: boolean;
}

interface ApiEnvelope<T> {
  data: T;
}

export const interviewRoomService = {
  async issueTicket(interviewId: number): Promise<RoomTicketDTO> {
    const res = await apiClient.post<ApiEnvelope<RoomTicketDTO>>(
      `/interview-rooms/${interviewId}/ticket`,
    );
    return res.data.data;
  },

  async sendSignal(
    interviewId: number,
    type: string,
    payload: string,
  ): Promise<void> {
    await apiClient.post(`/interview-rooms/${interviewId}/signal`, {
      type,
      payload,
    });
  },

  eventsUrl(interviewId: number, ticket: string): string {
    return `${API_BASE_URL}/interview-rooms/${interviewId}/events?ticket=${encodeURIComponent(ticket)}`;
  },
};
