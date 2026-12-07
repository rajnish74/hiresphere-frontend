export type InterviewStatus =
  | "PROPOSED"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED";

export interface InterviewSlotDTO {
  id: number;
  startsAt: string;
  endsAt: string;
  selected: boolean;
}

export interface InterviewDTO {
  id: number;
  applicationId: number;
  jobTitle: string;
  candidateName: string;
  roundTitle: string;
  meetingLink: string | null;
  notes: string | null;
  status: InterviewStatus;
  confirmedSlotId: number | null;
  createdAt: string;
  slots: InterviewSlotDTO[];
}

export interface ProposeInterviewPayload {
  roundTitle: string;
  meetingLink?: string;
  notes?: string;
  slots: Array<{
    startsAt: string;
    endsAt: string;
  }>;
}
