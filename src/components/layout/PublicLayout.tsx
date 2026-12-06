import React from "react";
import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { PageLoader } from "@/components/common/states";
import { LandingNavbar } from "@/features/landing/components/LandingNavbar";
import { LandingFooter } from "@/features/landing/components/LandingFooter";

export const PublicLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      {/* Public Header: Logo + Nav Links + Sign In / Create Account */}
      <LandingNavbar />

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>

      {/* Public Footer */}
      <LandingFooter />
    </div>
  );
};
