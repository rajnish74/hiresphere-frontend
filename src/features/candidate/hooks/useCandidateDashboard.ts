import { useQuery } from "@tanstack/react-query";
import { candidateService } from "@/services/candidateService";
import { jobService } from "@/services/jobService";
import { queryKeys } from "@/lib/queryKeys";
import {
  formatExperience,
  formatSalary,
  humanizeEnum,
  initials,
} from "@/lib/format";
import { normalizeApplicationStatus } from "../status";
import type {
  CandidateDashboardResponse,
  RecentAppItem,
  RecommendedJobItem,
} from "../types";
import type { ProfileViewerItem } from "../components/ProfileViewsModal";
import type { JobFlags } from "@/types/job";

export interface FunnelStage {
  key: "APPLIED" | "SHORTLISTED" | "INTERVIEW" | "OFFER" | "HIRED";
  label: string;
  count: number;
}

export interface ChecklistItem {
  key: string;
  label: string;
  points: number;
  done: boolean;
  /** Where the profile page should open to complete it */
  tab: string;
}

// Mirrors ProfileCompleteness.java (points) and the profile page's tab keys.
const CHECKLIST: Omit<ChecklistItem, "done">[] = [
  { key: "resume", label: "Upload your resume", points: 20, tab: "resume" },
  { key: "skills", label: "Add your skills", points: 20, tab: "skills" },
  {
    key: "headline",
    label: "Add a job title / headline",
    points: 15,
    tab: "personal",
  },
  {
    key: "summary",
    label: "Write a short summary",
    points: 15,
    tab: "personal",
  },
  {
    key: "education",
    label: "Add your education",
    points: 15,
    tab: "education",
  },
  {
    key: "experience",
    label: "Add your work experience",
    points: 15,
    tab: "experience",
  },
];

export function useCandidateDashboard() {
  const dashboard = useQuery({
    queryKey: queryKeys.candidate.dashboard,
    queryFn: candidateService.getDashboard,
    select: (res) => res.data as CandidateDashboardResponse,
  });

  const views = useQuery({
    queryKey: queryKeys.candidate.profileViews,
    queryFn: candidateService.getProfileViews,
    select: (res) => (res.data?.viewers ?? []) as ProfileViewerItem[],
  });

  // The backend has no recommendation endpoint yet, so this is "latest openings".
  const latestJobs = useQuery({
    queryKey: ["jobs", "latest", 4],
    queryFn: () => jobService.searchJobs({ size: 4, sort: "NEWEST" }),
    select: (res): RecommendedJobItem[] =>
      res.data.content.map((j) => ({
        id: j.id,
        role: j.title,
        company: j.companyName,
        location: j.location || "Location not specified",
        logo: initials(j.companyName),
        type: humanizeEnum(j.jobType),
        workMode: humanizeEnum(j.workMode),
        exp: formatExperience(j.minExperienceYears, j.maxExperienceYears),
        salary:
          formatSalary(j.salaryMin, j.salaryMax, j.salaryPeriod ?? "YEAR") ??
          "Not disclosed",
      })),
  });

  // Fetch match flags for all latest jobs in one batch.
  const latestJobIds = (latestJobs.data ?? []).map((j) => j.id);

  const latestFlags = useQuery({
    queryKey: queryKeys.jobs.flags(latestJobIds),
    queryFn: () => candidateService.getJobFlags(latestJobIds),
    enabled: latestJobIds.length > 0,
    select: (res) => (res.data ?? {}) as Record<number, JobFlags>,
  });

  const d = dashboard.data;
  const by = d?.applicationsByStatus ?? {};
  const n = (k: string) => by[k] ?? 0;

  const recentApps: RecentAppItem[] = (d?.recentApplications ?? []).map((a) => {
    const { status, label } = normalizeApplicationStatus(a.status);
    return {
      id: a.id,
      role: a.jobTitle,
      company: a.companyName,
      logo: initials(a.companyName),
      logoBg: "bg-primary-600",
      status,
      statusLabel: label,
      updatedAt: a.updatedAt || a.appliedAt,
    };
  });

  const missing = new Set(d?.profile?.missing ?? []);
  const checklist: ChecklistItem[] = CHECKLIST.map((c) => ({
    ...c,
    done: !missing.has(c.key),
  }));

  const funnel: FunnelStage[] = [
    { key: "APPLIED", label: "Applied", count: n("APPLIED") },
    { key: "SHORTLISTED", label: "Shortlisted", count: n("SHORTLISTED") },
    { key: "INTERVIEW", label: "Interview", count: n("INTERVIEW") },
    { key: "OFFER", label: "Offer", count: n("OFFER") },
    { key: "HIRED", label: "Hired", count: n("HIRED") },
  ];

  return {
    isLoading: dashboard.isLoading,
    isError: dashboard.isError,
    error: dashboard.error,
    refetch: dashboard.refetch,
    profilePercentage: d?.profile?.percentage ?? 0,
    checklist,
    funnel,
    closed: { rejected: n("REJECTED"), withdrawn: n("WITHDRAWN") },
    stats: {
      total: d?.totalApplications ?? 0,
      inProgress: n("APPLIED") + n("SHORTLISTED") + n("INTERVIEW"),
      offers: n("OFFER") + n("HIRED"),
      savedJobs: d?.savedJobs ?? 0,
      appliedThisWeek: d?.thisWeek?.applications ?? 0,
    },
    profileViewersCount: d?.profileViewers30d ?? 0,
    profileViewersList: views.data ?? [],
    recentApps,
    latestJobs: (latestJobs.data ?? []).map((j) => ({
      ...j,
      matchPercent: latestFlags.data?.[j.id]?.matchPercent ?? null,
    })),
  };
}
