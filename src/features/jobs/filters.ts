import type { SearchJobsParams } from "@/services/jobService";
import type { JobSortOption } from "@/types/job";

export const PAGE_SIZE = 10;

export interface JobFilters {
  q: string;
  location: string;
  jobTypes: string[];
  workModes: string[];
  experience: string; // ALL | ENTRY | JUNIOR | MID | SENIOR
  minSalary: number;
  quick: string;
  sort: JobSortOption;
  companyId?: number;
  page: number;
}

export const DEFAULT_QUICK = "All Jobs";

export function parseFilters(p: URLSearchParams): JobFilters {
  const company = Number(p.get("companyId"));
  return {
    q: p.get("q") ?? "",
    location: p.get("location") ?? "",
    jobTypes: p.getAll("jobType"),
    workModes: p.getAll("workMode"),
    experience: p.get("exp") ?? "ALL",
    minSalary: Number(p.get("minSalary")) || 0,
    quick: p.get("quick") ?? DEFAULT_QUICK,
    sort: (p.get("sort") as JobSortOption) ?? "NEWEST",
    companyId: company > 0 ? company : undefined,
    page: Math.max(0, Number(p.get("page")) || 0),
  };
}

export function serializeFilters(f: JobFilters): URLSearchParams {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.location) p.set("location", f.location);
  f.jobTypes.forEach((t) => p.append("jobType", t));
  f.workModes.forEach((m) => p.append("workMode", m));
  if (f.experience !== "ALL") p.set("exp", f.experience);
  if (f.minSalary > 0) p.set("minSalary", String(f.minSalary));
  if (f.quick !== DEFAULT_QUICK) p.set("quick", f.quick);
  if (f.sort !== "NEWEST") p.set("sort", f.sort);
  if (f.companyId) p.set("companyId", String(f.companyId));
  if (f.page > 0) p.set("page", String(f.page));
  return p;
}

const EXP_RANGES: Record<string, { min: number; max?: number }> = {
  ENTRY: { min: 0, max: 1 },
  JUNIOR: { min: 1, max: 3 },
  MID: { min: 3, max: 5 },
  SENIOR: { min: 5 },
};

/** Maps UI filters (incl. the quick-filter pills) to backend query params. */
export function toSearchParams(f: JobFilters): SearchJobsParams {
  let jobTypes = [...f.jobTypes];
  let workModes = [...f.workModes];
  let postedWithinDays: number | undefined;

  switch (f.quick) {
    case "Remote":
      workModes = ["REMOTE"];
      break;
    case "Internships":
      jobTypes = ["INTERNSHIP"];
      break;
    case "Full time":
      jobTypes = ["FULL_TIME"];
      break;
    case "Part time":
      jobTypes = ["PART_TIME"];
      break;
    case "Posted this week":
      postedWithinDays = 7;
      break;
  }

  const expRange = EXP_RANGES[f.experience];

  return {
    q: f.q || undefined,
    location: f.location || undefined,
    jobType: jobTypes.length ? jobTypes : undefined,
    workMode: workModes.length ? workModes : undefined,
    minExperience: expRange?.min,
    maxExperience: expRange?.max,
    minSalary: f.minSalary > 0 ? f.minSalary : undefined,
    postedWithinDays,
    companyId: f.companyId,
    sort: f.sort,
    page: f.page,
    size: PAGE_SIZE,
  };
}
