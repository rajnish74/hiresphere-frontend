import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getTimeGreeting } from "@/lib/greeting";
import { recruiterService } from "@/services/recruiterService";
import { CompanyVerificationBanner } from "../components/dashboard/CompanyVerificationBanner";
import { RecruiterActionQueue } from "../components/dashboard/RecruiterActionQueue";
import {
  RecruiterStatsRow,
  type StatsFilterKey,
} from "../components/dashboard/RecruiterStatsRow";
import { RequisitionsFunnelTable } from "../components/dashboard/RequisitionsFunnelTable";
import { RecentHiringActivityWidget } from "../components/dashboard/RecentHiringActivityWidget";
import {
  CompanyApplicationsTable,
  type EnrichedApplication,
} from "../components/dashboard/CompanyApplicationsTable";
import { CandidateDetailDrawer } from "../components/pipeline/CandidateDetailDrawer";
import { MoveStageModal } from "../components/pipeline/MoveStageModal";

import { Loader2 } from "lucide-react";
import type {
  CompanyResponse,
  JobSummaryResponse,
  ApplicationStatus,
  RecruiterApplicationSummary,
} from "../types";
import { UpcomingInterviewsWidget } from "@/features/interviews/components/UpcomingInterviewsWidget";

export const RecruiterDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [company, setCompany] = useState<CompanyResponse | null>(null);
  const [jobs, setJobs] = useState<JobSummaryResponse[]>([]);
  const [allApplications, setAllApplications] = useState<EnrichedApplication[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(true);

  // Filter state for stats row and table
  const [activeStatsFilter, setActiveStatsFilter] =
    useState<StatsFilterKey>("ALL_APPLICANTS");
  const [statusTab, setStatusTab] = useState<"ALL" | ApplicationStatus>("ALL");

  // Candidate detail drawer and move modal
  const [selectedCandidateId, setSelectedCandidateId] = useState<number | null>(
    null,
  );
  const [movingApplication, setMovingApplication] =
    useState<RecruiterApplicationSummary | null>(null);

  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    try {
      // 1. Fetch Company Status
      try {
        const compRes = await recruiterService.getCompany();
        if (compRes?.data) {
          setCompany(compRes.data);
        }
      } catch {
        // No company profile created yet
      }

      // 2. Fetch My Company Jobs
      const jobsRes = await recruiterService.listJobs(undefined, 0, 50);
      const jobList: JobSummaryResponse[] = jobsRes?.data?.content || [];
      setJobs(jobList);

      // 3. Fetch Real Applications Across All Jobs in Parallel
      if (jobList.length > 0) {
        const appPromises = jobList.map(async (j) => {
          try {
            const res = await recruiterService.getJobApplications(
              j.id,
              undefined,
              0,
              50,
            );
            const content = res?.data?.content || [];
            return content.map((app: RecruiterApplicationSummary) => ({
              ...app,
              jobTitle: j.title,
              jobId: j.id,
            }));
          } catch {
            return [];
          }
        });

        const results = await Promise.all(appPromises);
        const combined = results.flat();
        combined.sort(
          (a, b) =>
            new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime(),
        );
        setAllApplications(combined);
      } else {
        setAllApplications([]);
      }
    } catch {
      // Handle gracefully
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
    const onRealtime = () => {
      void fetchDashboardData();
    };
    window.addEventListener("hiresphere:realtime-sync", onRealtime);
    return () => {
      window.removeEventListener("hiresphere:realtime-sync", onRealtime);
    };
  }, [fetchDashboardData]);

  // Real Database Metrics
  const activeJobsCount = jobs.filter((j) => j.status === "PUBLISHED").length;
  const totalApplicantsCount = allApplications.length;
  const unreviewedCount = allApplications.filter(
    (a) => a.status === "APPLIED",
  ).length;
  const shortlistedCount = allApplications.filter(
    (a) => a.status === "SHORTLISTED",
  ).length;
  const interviewsCount = allApplications.filter(
    (a) => a.status === "INTERVIEW",
  ).length;
  const hiredCount = allApplications.filter((a) => a.status === "HIRED").length;
  const rejectedCount = allApplications.filter(
    (a) => a.status === "REJECTED",
  ).length;

  const scrollToStream = () => {
    document
      .getElementById("candidate-stream")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleStatsCardClick = (key: StatsFilterKey) => {
    setActiveStatsFilter(key);
    switch (key) {
      case "ACTIVE_JOBS":
        navigate("/recruiter/jobs");
        return;
      case "ALL_APPLICANTS":
        setStatusTab("ALL");
        break;
      case "SHORTLISTED":
        setStatusTab("SHORTLISTED");
        break;
      case "INTERVIEW":
        setStatusTab("INTERVIEW");
        break;
      case "HIRED":
        setStatusTab("HIRED");
        break;
      case "REJECTED":
        setStatusTab("REJECTED");
        break;
    }
    scrollToStream();
  };

  const { greeting, dateLabel } = getTimeGreeting(user?.fullName, "Hiring Lead");

  if (isLoading && jobs.length === 0) {
    return (
      <div className="p-20 text-center space-y-3">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin mx-auto" />
        <p className="text-xs text-slate-400 font-semibold">
          Loading ATS command center & candidate pipeline...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {greeting}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {company?.name
              ? `${dateLabel} · Hiring Operations & Talent Triage for ${company.name}.`
              : "Here's your hiring pipeline overview and candidate activity."}
          </p>
        </div>
      </div>

      {/* Upcoming Interviews */}
      <UpcomingInterviewsWidget role="RECRUITER" />

      {/* 2. Verification Warning / Setup Banner */}
      <CompanyVerificationBanner company={company} />

      {/* 3. Action Queue (Needs Your Review) */}
      <RecruiterActionQueue
        unreviewedCount={unreviewedCount}
        interviewCount={interviewsCount}
        activeJobsCount={activeJobsCount}
        onSelectAction={(stage) => {
          if (stage === "INTERVIEW") {
            navigate("/recruiter/interviews");
            return;
          }
          if (stage) setStatusTab(stage);
          scrollToStream();
        }}
        onNavigateJobs={() => navigate("/recruiter/jobs")}
      />

      {/* 4. Clickable ATS Metric Funnel Row */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Requisition Funnel Metrics (Click card to filter candidate stream)
          </span>
        </div>

        <RecruiterStatsRow
          activeJobsCount={activeJobsCount}
          totalApplicantsCount={totalApplicantsCount}
          shortlistedCount={shortlistedCount}
          interviewsCount={interviewsCount}
          hiredCount={hiredCount}
          rejectedCount={rejectedCount}
          activeFilter={activeStatsFilter}
          onSelectFilter={handleStatsCardClick}
        />
      </div>

      {/* 5. Live Requisitions Pipeline Funnel Table & Recent Activity Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RequisitionsFunnelTable jobs={jobs} applications={allApplications} />
        </div>
        <div className="lg:col-span-1">
          <RecentHiringActivityWidget
            applications={allApplications}
            onSelectCandidate={(id) => setSelectedCandidateId(id)}
          />
        </div>
      </div>

      {/* 6. High-Density Talent Triage Stream */}
      <div id="candidate-stream">
        <CompanyApplicationsTable
          applications={allApplications}
          activeStatusTab={statusTab}
          onChangeStatusTab={(tab) => {
            setStatusTab(tab);
            if (tab === "ALL") setActiveStatsFilter("ALL_APPLICANTS");
            else if (tab === "SHORTLISTED") setActiveStatsFilter("SHORTLISTED");
            else if (tab === "INTERVIEW") setActiveStatsFilter("INTERVIEW");
            else if (tab === "HIRED") setActiveStatsFilter("HIRED");
            else if (tab === "REJECTED") setActiveStatsFilter("REJECTED");
          }}
          onSelectCandidate={(id) => setSelectedCandidateId(id)}
          onMoveStage={(app) => setMovingApplication(app)}
          onRefresh={fetchDashboardData}
        />
      </div>

      {/* 7. Candidate Detail Slide-Over Drawer */}
      {selectedCandidateId && (
        <CandidateDetailDrawer
          applicationId={selectedCandidateId}
          onClose={() => setSelectedCandidateId(null)}
          onMoveStage={(app) => {
            setSelectedCandidateId(null);
            setMovingApplication(app);
          }}
        />
      )}

      {/* 8. Move Stage Modal */}
      {movingApplication && (
        <MoveStageModal
          application={movingApplication}
          onClose={() => setMovingApplication(null)}
          onSuccess={fetchDashboardData}
        />
      )}
    </div>
  );
};
