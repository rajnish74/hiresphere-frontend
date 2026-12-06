/** Mirrors com.hiresphere.application.entity.ApplicationStatus */
export type AppStatus =
  | "APPLIED"
  | "SHORTLISTED"
  | "INTERVIEW"
  | "OFFER"
  | "HIRED"
  | "REJECTED"
  | "WITHDRAWN";

export type StatusFilter = AppStatus | "ALL";

/** Mirrors ApplicationSummary.java. Note: no location, salary or job type. */
export interface ApplicationSummaryDTO {
  id: number;
  jobId: number;
  jobTitle: string;
  companyName: string;
  status: AppStatus;
  appliedAt: string;
  updatedAt: string;
}

/** Mirrors TimelineEntry.java */
export interface TimelineEntryDTO {
  from: AppStatus | null;
  to: AppStatus;
  at: string;
  note: string | null;
}

/** Mirrors ApplicationDetailResponse.java */
export interface ApplicationDetailDTO {
  id: number;
  jobId: number;
  jobTitle: string;
  companyName: string;
  status: AppStatus;
  coverLetter: string | null;
  resumeName: string | null;
  appliedAt: string;
  updatedAt: string;
  timeline: TimelineEntryDTO[];
  phone: string | null;
  currentLocation: string | null;
  expectedSalary: number | null;
  availableFrom: string | null;
}

export interface ApplicationCountsDTO {
  total: number;
  byStatus: Partial<Record<AppStatus, number>>;
}

type BadgeVariant =
  | "in-review"
  | "shortlisted"
  | "interview"
  | "offer"
  | "hired"
  | "rejected"
  | "default";

export const STATUS_META: Record<
  AppStatus,
  { label: string; badge: BadgeVariant; dot: string; hint: string }
> = {
  APPLIED: {
    label: "Applied",
    badge: "in-review",
    dot: "bg-blue-500",
    hint: "The employer has your application. You will be notified when the status changes.",
  },
  SHORTLISTED: {
    label: "Shortlisted",
    badge: "shortlisted",
    dot: "bg-emerald-500",
    hint: "You made the shortlist. The employer may contact you about an interview.",
  },
  INTERVIEW: {
    label: "Interview",
    badge: "interview",
    dot: "bg-violet-500",
    hint: "You are in the interview stage. The employer will reach out with next steps.",
  },
  OFFER: {
    label: "Offer received",
    badge: "offer",
    dot: "bg-amber-500",
    hint: "You have an offer. Get in touch with the employer to confirm. Withdrawing declines it.",
  },
  HIRED: {
    label: "Hired",
    badge: "hired",
    dot: "bg-emerald-700",
    hint: "Congratulations, you got the job.",
  },
  REJECTED: {
    label: "Not selected",
    badge: "rejected",
    dot: "bg-rose-400",
    hint: "The employer decided not to move forward. Keep going, there are more roles to apply to.",
  },
  WITHDRAWN: {
    label: "Withdrawn",
    badge: "default",
    dot: "bg-slate-400",
    hint: "You withdrew this application.",
  },
};

/** Filter tabs, in pipeline order. Each maps 1:1 to a backend status. */
export const FILTER_TABS: { key: StatusFilter; label: string }[] = [
  { key: "ALL", label: "All" },
  { key: "APPLIED", label: "Applied" },
  { key: "SHORTLISTED", label: "Shortlisted" },
  { key: "INTERVIEW", label: "Interview" },
  { key: "OFFER", label: "Offer" },
  { key: "HIRED", label: "Hired" },
  { key: "REJECTED", label: "Not selected" },
  { key: "WITHDRAWN", label: "Withdrawn" },
];

/** Same rule as ApplicationStatus.next(): only these can still move to WITHDRAWN. */
export const canWithdraw = (s: AppStatus) =>
  s === "APPLIED" || s === "SHORTLISTED" || s === "INTERVIEW" || s === "OFFER";

export function parseStatusFilter(raw: string | null): StatusFilter {
  const up = raw?.toUpperCase();
  return FILTER_TABS.some((t) => t.key === up) ? (up as StatusFilter) : "ALL";
}
