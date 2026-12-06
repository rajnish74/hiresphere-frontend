import React, { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { PageLoader } from "@/components/common/states";
import { AppNavbar } from "./AppNavbar";

/**
 * Candidate portal shell: the same top navbar as the public site, no sidebar.
 * A candidate only has a handful of destinations (Dashboard, Jobs, Applications,
 * Saved, Profile), so a top bar is enough and gives the content the full width.
 * Auth/role checks live in <ProtectedRoute> (see App.tsx).
 */
export const CandidateLayout: React.FC = () => (
  <div className="flex min-h-dvh flex-col bg-surface-50">
    <AppNavbar />
    <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
    </main>
  </div>
);
