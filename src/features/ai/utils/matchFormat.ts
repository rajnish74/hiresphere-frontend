import type {
  FitLabel,
  MatchExperienceBreakdown,
  MatchLocationBreakdown,
  MatchSkillsBreakdown,
} from "@/types/ai";

export const FIT_STYLES: Record<
  FitLabel,
  { label: string; pill: string; ring: string; scoreText: string }
> = {
  STRONG: {
    label: "Strong Fit",
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200",
    ring: "border-emerald-300 bg-emerald-50/70",
    scoreText: "text-emerald-700",
  },
  GOOD: {
    label: "Good Fit",
    pill: "bg-primary-50 text-primary-700 border-primary-200",
    ring: "border-primary-300 bg-primary-50/70",
    scoreText: "text-primary-700",
  },
  PARTIAL: {
    label: "Partial Fit",
    pill: "bg-amber-50 text-amber-700 border-amber-200",
    ring: "border-amber-300 bg-amber-50/70",
    scoreText: "text-amber-700",
  },
  LOW: {
    label: "Low Fit",
    pill: "bg-rose-50 text-rose-700 border-rose-200",
    ring: "border-rose-300 bg-rose-50/70",
    scoreText: "text-rose-700",
  },
  UNKNOWN: {
    label: "Profile Incomplete",
    pill: "bg-slate-100 text-slate-600 border-slate-200",
    ring: "border-slate-200 bg-slate-50",
    scoreText: "text-slate-600",
  },
};

export function describeSkills(skills: MatchSkillsBreakdown) {
  if (skills.status === "NO_JOB_SKILLS") {
    return {
      headline: "Not specified",
      subtext: "Job lists no required skills",
    };
  }
  if (skills.status === "NO_CANDIDATE_SKILLS") {
    return {
      headline: "Add skills",
      subtext: "Update your profile to score skills",
    };
  }
  const total = skills.matched.length + skills.missing.length;
  return {
    headline: `${skills.percent ?? 0}% match`,
    subtext: `${skills.matched.length} of ${total} skills matched`,
  };
}

export function describeExperience(exp: MatchExperienceBreakdown) {
  const req =
    exp.requiredMaxYears != null
      ? `${exp.requiredMinYears}–${exp.requiredMaxYears} yrs required`
      : `${exp.requiredMinYears}+ yrs required`;

  if (exp.status === "UNKNOWN") {
    return { headline: "Not scored", subtext: req };
  }
  if (exp.status === "MEETS") {
    return {
      headline: exp.overqualified
        ? `${exp.candidateYears ?? 0} yrs (Overqualified)`
        : `${exp.candidateYears ?? 0} yrs · Meets`,
      subtext: req,
    };
  }
  return {
    headline: `${exp.candidateYears ?? 0} yrs (${exp.shortfallYears} yr gap)`,
    subtext: req,
  };
}

export function describeLocation(loc: MatchLocationBreakdown) {
  switch (loc.status) {
    case "REMOTE":
      return {
        headline: "Remote friendly",
        subtext: loc.jobLocation || "Work from anywhere",
      };
    case "SAME_CITY":
      return {
        headline: "Same city",
        subtext: loc.jobLocation || loc.candidateLocation || "Location matched",
      };
    case "DIFFERENT_CITY":
      return {
        headline: "Different city",
        subtext: loc.jobLocation
          ? `Job in ${loc.jobLocation}`
          : "Relocation may be needed",
      };
    default:
      return {
        headline: "Not specified",
        subtext: loc.jobLocation || "Add your city in profile",
      };
  }
}

const DEGRADED_MESSAGES: Record<string, string> = {
  UPSTREAM:
    "AI is temporarily unavailable — showing the quick breakdown instead.",
  TIMEOUT: "AI took too long to respond — showing the quick breakdown instead.",
  RATE_LIMITED:
    "AI is busy right now — showing the quick breakdown. Try again in a minute.",
  USER_RATE_LIMITED:
    "You're sending AI requests too fast — please wait a minute and try again.",
  BUDGET_EXCEEDED:
    "You've reached your daily AI limit (resets at midnight UTC) — showing quick breakdown.",
  GLOBAL_BUDGET_EXCEEDED:
    "AI is paused for today — showing the quick breakdown instead.",
  CIRCUIT_OPEN:
    "AI is temporarily paused to recover — please try again in a few minutes.",
  BUSY: "Too many AI requests right now — please try again in a moment.",
  DISABLED: "AI explanations are currently turned off.",
  INVALID_OUTPUT:
    "AI response couldn't be verified — showing the quick breakdown instead.",
};

export function formatDegradedReason(reason: string | null): string {
  if (!reason) return "Showing quick breakdown instead of AI.";
  return (
    DEGRADED_MESSAGES[reason] ??
    "AI is temporarily unavailable — showing the quick breakdown instead."
  );
}
