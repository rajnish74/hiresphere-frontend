import type { AppNotification } from "@/types/notification";
import type { UserRole } from "@/context/AuthContext";

/**
 * Where a notification should take the user. Matches the deep links used in
 * the notification emails, so email and in-app behave the same.
 * Returns null when there is nothing sensible to open.
 */
export function notificationLink(
  n: AppNotification,
  role?: UserRole,
): string | null {
  if (!n.targetType || n.targetId == null) return null;
  const isCandidate = role === "CANDIDATE";

  switch (n.targetType) {
    case "APPLICATION":
      return isCandidate
        ? `/applications/${n.targetId}`
        : `/recruiter/applications/${n.targetId}`;
    case "JOB":
      return isCandidate
        ? `/jobs/${n.targetId}`
        : `/recruiter/jobs/${n.targetId}`;
    case "COMPANY":
      return isCandidate ? null : "/recruiter/company";
    default:
      return null;
  }
}
