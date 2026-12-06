export interface ApplicationMessageDTO {
  id: number;
  senderUserId: number;
  senderRole: string;
  senderName: string;
  body: string;
  readAt: string | null;
  createdAt: string;
  mine: boolean;
}

export interface MessageThreadDTO {
  applicationId: number;
  canSend: boolean;
  lockReason: string | null;
  messages: ApplicationMessageDTO[];
}
