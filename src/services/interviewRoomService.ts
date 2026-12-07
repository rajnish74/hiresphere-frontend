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
  async issueTicket(roomKey: string): Promise<RoomTicketDTO> {
    const res = await apiClient.post<ApiEnvelope<RoomTicketDTO>>(
      `/interview-rooms/${encodeURIComponent(roomKey)}/ticket`,
    );
    return res.data.data;
  },

  async sendSignal(
    roomKey: string,
    type: string,
    payload: string,
  ): Promise<void> {
    await apiClient.post(
      `/interview-rooms/${encodeURIComponent(roomKey)}/signal`,
      {
        type,
        payload,
      },
    );
  },

  eventsUrl(roomKey: string, ticket: string): string {
    return `${API_BASE_URL}/interview-rooms/${encodeURIComponent(roomKey)}/events?ticket=${encodeURIComponent(ticket)}`;
  },
};
