import type { JobFlags, PublicJobSummary } from "@/types/job";
import type { JobItem } from "./types";
import {
  formatExperience,
  formatSalary,
  humanizeEnum,
  initials,
  timeAgo,
} from "@/lib/format";

/**
 * PublicJobSummary (+ optional per-user flags) -> JobItem.
 * Public search only returns jobs of APPROVED companies (enforced in
 * JobSpecifications), so `isVerified` is a fact, not a decoration.
 */
export function toJobItem(job: PublicJobSummary, flags?: JobFlags): JobItem {
  return {
    id: job.id,
    title: job.title,
    company: job.companyName,
    companyId: job.companyId,
    location: job.location || "Location not specified",
    logo: initials(job.companyName),
    logoBg: "bg-primary-600",
    isVerified: true,
    jobType: humanizeEnum(job.jobType),
    workMode: humanizeEnum(job.workMode),
    experience: formatExperience(job.minExperienceYears, job.maxExperienceYears),
    salary: formatSalary(job.salaryMin, job.salaryMax, job.salaryPeriod ?? "YEAR"),
    postedTime: timeAgo(job.publishedAt),
    matchScore: flags?.matchPercent ?? null,
    skills: job.skills ?? [],
    isSaved: flags?.saved ?? false,
    applicationStatus: flags?.applicationStatus ?? null,
  };
}
