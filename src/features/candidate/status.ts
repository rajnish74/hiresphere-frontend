import type { ApplicationStatus } from "./types";

/**
 * Backend enum (ApplicationStatus.java):
 * APPLIED, SHORTLISTED, INTERVIEW, OFFER, HIRED, REJECTED, WITHDRAWN.
 * The old mapping looked for a non-existent "IN_REVIEW" and silently showed
 * OFFER and HIRED as "In Review", so candidates never saw their offers.
 */
export function normalizeApplicationStatus(raw?: string | null): {
  status: ApplicationStatus;
  label: string;
} {
  switch ((raw ?? "APPLIED").toUpperCase()) {
    case "SHORTLISTED":
      return { status: "shortlisted", label: "Shortlisted" };
    case "INTERVIEW":
      return { status: "interview", label: "Interview" };
    case "OFFER":
      return { status: "offer", label: "Offer received" };
    case "HIRED":
      return { status: "hired", label: "Hired" };
    case "REJECTED":
      return { status: "rejected", label: "Rejected" };
    case "WITHDRAWN":
      return { status: "rejected", label: "Withdrawn" };
    case "APPLIED":
    default:
      return { status: "in-review", label: "Applied" };
  }
}
