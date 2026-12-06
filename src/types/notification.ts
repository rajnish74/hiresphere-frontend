/** Mirrors com.hiresphere.notification.entity.NotificationType */
export type NotificationType =
  | "APPLICATION_SUBMITTED"
  | "APPLICATION_WITHDRAWN"
  | "APPLICATION_STATUS_CHANGED"
  | "COMPANY_STATUS_CHANGED"
  | "JOB_HIDDEN"
  | "JOB_REPORT_CLOSED";

/** Mirrors com.hiresphere.notification.entity.NotificationTarget */
export type NotificationTarget = "APPLICATION" | "JOB" | "COMPANY";

/** Mirrors com.hiresphere.notification.dto.NotificationResponse */
export interface AppNotification {
  id: number;
  type: NotificationType;
  subject: string;
  detail: string | null;
  note: string | null;
  targetType: NotificationTarget | null;
  targetId: number | null;
  read: boolean;
  createdAt: string;
}
