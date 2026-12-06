import { usePublicStats } from "@/features/landing/hooks/useLandingData";

const nf = new Intl.NumberFormat("en-IN");

/** Real platform numbers for the auth banner, or null while loading / on error. */
export function useAuthBannerStats() {
  const { data } = usePublicStats();
  if (!data) return null;
  return [
    { value: nf.format(data.activeJobs), label: "Active jobs" },
    { value: nf.format(data.verifiedCompanies), label: "Verified companies" },
    { value: nf.format(data.hires), label: "Hires made" },
  ];
}
