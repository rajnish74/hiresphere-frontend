import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { AlertTriangle, Eye, RotateCw, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ErrorState, PageLoader } from "@/components/common/states";
import { authService } from "@/services/authService";
import { useAuth } from "@/context/AuthContext";
import { getErrorMessage } from "@/lib/errors";
import { useCandidateDashboard } from "./hooks/useCandidateDashboard";
import { DashboardStatsStrip } from "./components/DashboardStatsStrip";
import { ApplicationFunnel } from "./components/ApplicationFunnel";
import { RecentApplicationsCard } from "./components/RecentApplicationsCard";
import { RecommendedJobsCard } from "./components/RecommendedJobsCard";
import { ProfileChecklistCard } from "./components/ProfileChecklistCard";
import { ActivityFeedCard } from "./components/ActivityFeedCard";
import { ProfileViewsModal } from "./components/ProfileViewsModal";
import { CandidateAiToolsCard } from "@/features/ai/components/CandidateAiToolsCard";
import { UpcomingInterviewsWidget } from "../interviews/components/UpcomingInterviewsWidget";
import { HybridRecommendationsCard } from "./components/HybridRecommendationsCard";

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isViewsModalOpen, setIsViewsModalOpen] = useState(false);

  const d = useCandidateDashboard();

  const resend = useMutation({
    mutationFn: authService.resendVerification,
    onSuccess: () =>
      toast.success("Verification link sent", {
        description: `Check your inbox (${user?.email}) to verify your account.`,
      }),
    onError: (err) =>
      toast.error("Could not resend", {
        description: getErrorMessage(
          err,
          "Too many requests. Please try again in a few minutes.",
        ),
      }),
  });

  if (d.isLoading) return <PageLoader label="Loading your dashboard..." />;
  if (d.isError)
    return (
      <ErrorState
        message={getErrorMessage(d.error)}
        onRetry={() => d.refetch()}
      />
    );

  const firstName = user?.fullName?.split(" ")[0] || "there";

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12">
      {user && !user.emailVerified && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3 text-amber-800">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">
                Verify your email ({user.email}) to apply for jobs.
              </p>
              <p className="mt-0.5 text-[11px] text-amber-700">
                You can browse jobs and build your profile in the meantime.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => resend.mutate()}
            disabled={resend.isPending}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3.5 py-1.5 font-bold text-amber-800 transition-colors hover:bg-amber-100 disabled:opacity-50"
          >
            <RotateCw
              className={`h-3.5 w-3.5 ${resend.isPending ? "animate-spin" : ""}`}
            />
            Resend link
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Welcome back, {firstName}
            </h1>
            <button
              type="button"
              onClick={() => setIsViewsModalOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 shadow-2xs transition hover:bg-blue-100"
              title="See which companies viewed your profile"
            >
              <Eye className="h-3.5 w-3.5 text-blue-600" />
              {d.profileViewersCount}{" "}
              {d.profileViewersCount === 1 ? "profile view" : "profile views"}
              <span className="text-[10px] font-normal text-blue-600/80">
                · 30d
              </span>
            </button>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Here is where your job search stands today.
          </p>
        </div>

        <Button
          onClick={() => navigate("/jobs")}
          size="md"
          className="h-10 cursor-pointer px-5 text-xs font-semibold shadow-xs"
        >
          <Search className="mr-1.5 h-3.5 w-3.5" /> Find jobs
        </Button>
      </div>

      {/* Upcoming Interviews */}
      <UpcomingInterviewsWidget role="CANDIDATE" />

      <DashboardStatsStrip stats={d.stats} />
      <HybridRecommendationsCard />
      <CandidateAiToolsCard />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">
          <ApplicationFunnel
            stages={d.funnel}
            closed={d.closed}
            total={d.stats.total}
          />
          <RecentApplicationsCard applications={d.recentApps} />
          <RecommendedJobsCard jobs={d.latestJobs} />
        </div>

        {/* Right rail: what to do next, what changed */}
        <div className="space-y-6">
          <ProfileChecklistCard
            percentage={d.profilePercentage}
            items={d.checklist}
          />
          <ActivityFeedCard />
        </div>
      </div>

      <ProfileViewsModal
        isOpen={isViewsModalOpen}
        onClose={() => setIsViewsModalOpen(false)}
        viewers={d.profileViewersList}
        totalViews={d.profileViewersCount}
      />
    </div>
  );
};
