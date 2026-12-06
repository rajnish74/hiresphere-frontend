import React from "react";
import { LandingNavbar } from "../components/LandingNavbar";
import { LandingHero } from "../components/LandingHero";
import { LandingStats } from "../components/LandingStats";
import { TopCompaniesSection } from "../components/TopCompaniesSection";
import { FeaturedJobsSection } from "../components/FeaturedJobsSection"; // <-- Naya Featured Jobs Section!
import { LandingFeatures } from "../components/LandingFeatures";
import { LandingCtaBanner } from "../components/LandingCtaBanner";
import { LandingFooter } from "../components/LandingFooter";

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white">
      <LandingNavbar />
      <main>
        <LandingHero />
        <LandingStats />
        <TopCompaniesSection />
        <FeaturedJobsSection /> {/* <-- Jobs right on the landing page! */}
        <LandingFeatures />
        <LandingCtaBanner />
      </main>
      <LandingFooter />
    </div>
  );
};
