import { usePublicStats } from "@/features/landing/hooks/useLandingData";

const nf = new Intl.NumberFormat("en-IN");

/** Real platform numbers for the auth banner, or null while loading / on error. */
export function useAuthBannerStats() {
  const { data } = usePublicStats();
  if (!data) return null;
  return [
    {
      value: nf.format(data.activeJobs),
      label: data.activeJobs === 1 ? "Active job" : "Active jobs",
    },
    {
      value: nf.format(data.verifiedCompanies),
      label:
        data.verifiedCompanies === 1
          ? "Verified company"
          : "Verified companies",
    },
    {
      value: nf.format(data.hires),
      label: data.hires === 1 ? "Hire made" : "Hires made",
    },
  ];
}
