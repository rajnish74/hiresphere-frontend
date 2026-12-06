import type { SalaryPeriod } from "@/types/job";

/** "3 to 6 yrs", "Fresher", "5+ yrs" from the backend's min/max years. */
export function formatExperience(
  min?: number | null,
  max?: number | null,
): string {
  const lo = min ?? 0;
  if (max == null) return lo > 0 ? `${lo}+ yrs` : "Fresher";
  if (lo === 0 && max === 0) return "Fresher";
  return `${lo} to ${max} yrs`;
}

function compactINR(amount: number): string {
  if (amount >= 10_000_000) return `${trim(amount / 10_000_000)}Cr`;
  if (amount >= 100_000) return `${trim(amount / 100_000)}L`;
  if (amount >= 1_000) return `${trim(amount / 1_000)}K`;
  return String(Math.round(amount));
}

const trim = (n: number) => String(Number(n.toFixed(1)));

const PERIOD_SUFFIX: Record<SalaryPeriod, string> = {
  YEAR: "/ year",
  MONTH: "/ month",
  HOUR: "/ hour",
};

/**
 * Salary label that respects the backend's salaryPeriod.
 * Returns null when the recruiter did not publish a range, so the UI can
 * show "Not disclosed" instead of an invented number.
 */
export function formatSalary(
  min?: number | null,
  max?: number | null,
  period: SalaryPeriod = "YEAR",
): string | null {
  if (min == null && max == null) return null;
  const range =
    min != null && max != null && min !== max
      ? `₹${compactINR(min)} - ₹${compactINR(max)}`
      : `₹${compactINR((min ?? max) as number)}`;
  return `${range} ${PERIOD_SUFFIX[period]}`;
}

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** "2 days ago", "yesterday", "just now". */
export function timeAgo(iso?: string | null, now = Date.now()): string {
  if (!iso) return "recently";
  const diffSec = Math.round((new Date(iso).getTime() - now) / 1000);
  const abs = Math.abs(diffSec);
  if (abs < 60) return "just now";
  if (abs < 3600) return rtf.format(Math.round(diffSec / 60), "minute");
  if (abs < 86_400) return rtf.format(Math.round(diffSec / 3600), "hour");
  if (abs < 2_592_000) return rtf.format(Math.round(diffSec / 86_400), "day");
  return rtf.format(Math.round(diffSec / 2_592_000), "month");
}

/** "FULL_TIME" -> "Full time". */
export function humanizeEnum(value?: string | null): string {
  if (!value) return "";
  const s = value.replace(/_/g, " ").toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function initials(name?: string | null, length = 2): string {
  return (
    (name ?? "")
      .split(/\s+/)
      .filter(Boolean)
      .map((p) => p[0])
      .join("")
      .slice(0, length)
      .toUpperCase() || "HS"
  );
}

/** 1 -> "1 job", 3 -> "3 jobs". */
export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** "12 Nov 2026" */
export function formatDate(iso?: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Whole days from now until `iso` (negative if already past). null if no date. */
export function daysUntil(
  iso?: string | null,
  now = Date.now(),
): number | null {
  if (!iso) return null;
  return Math.ceil((new Date(iso).getTime() - now) / 86_400_000);
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}
