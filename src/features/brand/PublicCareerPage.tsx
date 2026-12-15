import React from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Building2, Loader2 } from "lucide-react";
import { brandService } from "@/services/brandService";
import { PublicCareerHero } from "./PublicCareerHero";
import { PublicCareerStorySection } from "./PublicCareerStorySection";
import { PublicCareerJobsSection } from "./PublicCareerJobsSection";
import { CompanyReviewsSection } from "./CompanyReviewsSection";

const ACCENT_HEX: Record<string, string> = {
  indigo: "#4f46e5",
  emerald: "#10b981",
  violet: "#8b5cf6",
  rose: "#f43f5e",
  amber: "#f59e0b",
  slate: "#475569",
};

const toHex = (color?: string | null) => {
  if (!color) return "#4f46e5";
  return color.startsWith("#")
    ? color
    : (ACCENT_HEX[color.toLowerCase()] ?? "#4f46e5");
};

export const PublicCareerPage: React.FC = () => {
  const { slug = "" } = useParams<{ slug: string }>();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["public-career-page", slug],
    queryFn: () => brandService.getPublicCareerPage(slug),
    enabled: Boolean(slug),
  });

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-xs font-semibold text-slate-500">
          Loading company careers...
        </p>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="py-24 flex flex-col items-center justify-center px-6 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shadow-xs">
          <Building2 className="w-7 h-7 text-slate-400" />
        </div>
        <h1 className="text-xl font-extrabold text-slate-900">
          Career page not found
        </h1>
        <p className="text-sm text-slate-500 max-w-md">
          This employer hasn&apos;t published a career microsite at{" "}
          <span className="font-mono text-slate-700">/careers/{slug}</span> yet.
        </p>
        <Link
          to="/jobs"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
        >
          Browse Open Jobs <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const { page, openJobs, reviewSummary, reviews } = data;
  const accentColor = toHex(page.accentColor);

  return (
    <div className="space-y-10 pb-8 text-slate-900">
      <PublicCareerHero
        companyName={page.companyName}
        verified={page.verified}
        industry={page.industry}
        tagline={page.tagline}
        location={page.location}
        website={page.website}
        accentColor={accentColor}
        openJobCount={openJobs.length}
        hiringRoundCount={page.hiringSteps.length}
        reviewCount={reviewSummary.totalReviews}
        averageRating={reviewSummary.averageOverall}
        recommendPercent={reviewSummary.recommendPercent}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <PublicCareerStorySection
          cultureSummary={page.cultureSummary}
          perks={page.perks}
          techStack={page.techStack}
          hiringSteps={page.hiringSteps}
          accentColor={accentColor}
        />

        <PublicCareerJobsSection
          companyName={page.companyName}
          openJobs={openJobs}
        />

        <section id="reviews" className="scroll-mt-24">
          <CompanyReviewsSection
            companyId={page.companyId}
            companyName={page.companyName}
            summary={reviewSummary}
            reviews={reviews}
            onRefresh={() => {
              void refetch();
            }}
          />
        </section>
      </div>
    </div>
  );
};

export default PublicCareerPage;
