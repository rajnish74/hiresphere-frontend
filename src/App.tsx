import { SupportHelpPage } from "@/features/support/pages/SupportHelpPage";
import { AdminSupportPage } from "@/features/admin/pages/AdminSupportPage";
import { lazy, Suspense, type ComponentType } from "react";

import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "./context/AuthContext";
import { ScrollToTop } from "./components/common/ScrollToTop";
import { PageLoader } from "./components/common/states";
import { ProtectedRoute } from "./components/routing/ProtectedRoute";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { usePageTracker } from "@/hooks/usePageTracker";

// Layouts stay eager: they are the shell every portal page renders inside.
import { CandidateLayout } from "./components/layout/CandidateLayout";
import { FocusLayout } from "./components/layout/FocusLayout";
import { PublicLayout } from "./components/layout/PublicLayout";
import { RecruiterLayout } from "./components/layout/RecruiterLayout";
import { AdminLayout } from "./components/layout/AdminLayout";
import { OAuthCallbackPage } from "./features/auth/pages/OAuthCallbackPage";
import { MaintenanceBanner } from "./components/common/MaintenanceBanner";
import { AcceptTeamInvitePage } from "@/features/recruiter/pages/AcceptTeamInvitePage";

// Onboarding pages
import { RecruiterOnboardingPage } from "@/features/onboarding/RecruiterOnboardingPage";
import { CandidateOnboardingPage } from "@/features/onboarding/CandidateOnboardingPage";
import { PwaInstallBanner } from "./components/common/PwaInstallBanner";

import { AdminOutboxPage } from "@/features/admin/pages/AdminOutboxPage";

/**
 * Route-level code splitting. Every page is its own chunk, so a candidate
 * never downloads the recruiter kanban board and vice versa.
 * Pages use named exports, so we adapt them to React.lazy's default-export shape.
 */
function page<T extends Record<string, ComponentType>>(
  loader: () => Promise<T>,
  name: keyof T,
) {
  return lazy(async () => ({ default: (await loader())[name] }));
}

// Public / marketing
const LandingPage = page(
  () => import("./features/landing/pages/LandingPage"),
  "LandingPage",
);

const WhyHireSpherePage = page(
  () => import("./features/landing/pages/WhyHireSpherePage"),
  "WhyHireSpherePage",
);

const AboutUsPage = page(
  () => import("./features/landing/pages/AboutUsPage"),
  "AboutUsPage",
);

// Brand / Career Pages
const RecruiterCareerPageBuilder = page(
  () => import("./features/brand/RecruiterCareerPageBuilder"),
  "RecruiterCareerPageBuilder",
);

const PublicCareerPage = page(
  () => import("./features/brand/PublicCareerPage"),
  "PublicCareerPage",
);

// Public Reference Form
const PublicReferenceFormPage = page(
  () => import("./features/reference/PublicReferenceFormPage"),
  "PublicReferenceFormPage",
);

// Public Outreach Reply
const OutreachReplyPage = lazy(
  () => import("./features/public/pages/OutreachReplyPage"),
);

// Skill Graph
const SkillGraphPage = page(
  () => import("./features/skill-graph/SkillGraphPage"),
  "SkillGraphPage",
);

// Salary Insights
const SalaryInsightsPage = page(
  () => import("./features/salary/SalaryInsightsPage"),
  "SalaryInsightsPage",
);

// Auth
const LoginPage = page(
  () => import("./features/auth/pages/LoginPage"),
  "LoginPage",
);

const RegisterPage = page(
  () => import("./features/auth/pages/RegisterPage"),
  "RegisterPage",
);

const VerifyEmailPage = page(
  () => import("./features/auth/pages/VerifyEmailPage"),
  "VerifyEmailPage",
);

const ForgotPasswordPage = page(
  () => import("./features/auth/pages/ForgotPasswordPage"),
  "ForgotPasswordPage",
);

const ResetPasswordPage = page(
  () => import("./features/auth/pages/ResetPasswordPage"),
  "ResetPasswordPage",
);

// Jobs & companies (public)
const JobListingPage = page(
  () => import("./features/jobs/JobListingPage"),
  "JobListingPage",
);

const JobDetailPage = page(
  () => import("./features/jobs/JobDetailPage"),
  "JobDetailPage",
);

const CompaniesPage = page(
  () => import("./features/company/CompaniesPage"),
  "CompaniesPage",
);

const CompanyDetailPage = page(
  () => import("./features/company/CompanyDetailPage"),
  "CompanyDetailPage",
);

// Candidate portal
const DashboardPage = page(
  () => import("./features/candidate/DashboardPage"),
  "DashboardPage",
);

const ApplyJobPage = page(
  () => import("./features/jobs/ApplyJobPage"),
  "ApplyJobPage",
);

const MyApplicationsPage = page(
  () => import("./features/candidate/MyApplicationsPage"),
  "MyApplicationsPage",
);

const SavedJobsPage = page(
  () => import("./features/candidate/SavedJobsPage"),
  "SavedJobsPage",
);

const CandidateProfilePage = page(
  () => import("./features/candidate/CandidateProfilePage"),
  "CandidateProfilePage",
);

const SettingsPage = page(
  () => import("./features/settings/SettingsPage"),
  "SettingsPage",
);

const ResumeBuilderPage = page(
  () => import("./features/resume-builder/ResumeBuilderPage"),
  "ResumeBuilderPage",
);

const MockInterviewPage = page(
  () => import("./features/mock-interview/MockInterviewPage"),
  "MockInterviewPage",
);

const SkillAssessmentsPage = page(
  () => import("./features/assessments/SkillAssessmentsPage"),
  "SkillAssessmentsPage",
);

// Career Coach
const CareerCoachPage = page(
  () => import("./features/career-coach/CareerCoachPage"),
  "CareerCoachPage",
);

// Referrals
const ReferralsPage = page(
  () => import("./features/referrals/ReferralsPage"),
  "ReferralsPage",
);

// Interview room
const InterviewRoomPage = page(
  () => import("./features/interview-room/InterviewRoomPage"),
  "InterviewRoomPage",
);

// Recruiter portal
const RecruiterDashboardPage = page(
  () => import("./features/recruiter/pages/RecruiterDashboardPage"),
  "RecruiterDashboardPage",
);

const ManageJobsPage = page(
  () => import("./features/recruiter/pages/ManageJobsPage"),
  "ManageJobsPage",
);

const PostJobPage = page(
  () => import("./features/recruiter/pages/PostJobPage"),
  "PostJobPage",
);

const CandidatePipelinePage = page(
  () => import("./features/recruiter/pages/CandidatePipelinePage"),
  "CandidatePipelinePage",
);

const RecruiterCompanyPage = page(
  () => import("./features/recruiter/pages/RecruiterCompanyPage"),
  "RecruiterCompanyPage",
);

const AllCandidatesPage = page(
  () => import("./features/recruiter/pages/AllCandidatesPage"),
  "AllCandidatesPage",
);

const RecruiterInterviewsPage = page(
  () => import("./features/recruiter/pages/RecruiterInterviewsPage"),
  "RecruiterInterviewsPage",
);

const RecruiterAnalyticsPage = page(
  () => import("./features/recruiter/pages/RecruiterAnalyticsPage"),
  "RecruiterAnalyticsPage",
);

// Recruiter Referrals
const RecruiterReferralsPage = page(
  () => import("./features/recruiter/pages/RecruiterReferralsPage"),
  "RecruiterReferralsPage",
);

// Recruiter Outreach
const RecruiterOutreachPage = page(
  () => import("./features/outreach/RecruiterOutreachPage"),
  "RecruiterOutreachPage",
);

// Recruiter Webhooks
const RecruiterWebhooksPage = lazy(
  () => import("./features/recruiter/pages/RecruiterWebhooksPage"),
);

// Admin console
const AdminDashboardPage = page(
  () => import("./features/admin/pages/AdminDashboardPage"),
  "AdminDashboardPage",
);

const AdminCompaniesPage = page(
  () => import("./features/admin/pages/AdminCompaniesPage"),
  "AdminCompaniesPage",
);

const AdminJobReportsPage = page(
  () => import("./features/admin/pages/AdminJobReportsPage"),
  "AdminJobReportsPage",
);

const AdminUsersPage = page(
  () => import("./features/admin/pages/AdminUsersPage"),
  "AdminUsersPage",
);

const AdminJobsPage = page(
  () => import("./features/admin/pages/AdminJobsPage"),
  "AdminJobsPage",
);

const AdminApplicationsPage = page(
  () => import("./features/admin/pages/AdminApplicationsPage"),
  "AdminApplicationsPage",
);

const AdminAiPage = page(
  () => import("./features/admin/pages/AdminAiPage"),
  "AdminAiPage",
);

const AdminAuditLogsPage = page(
  () => import("./features/admin/pages/AdminAuditLogsPage"),
  "AdminAuditLogsPage",
);

const AdminEmailLogsPage = page(
  () => import("./features/admin/pages/AdminEmailLogsPage"),
  "AdminEmailLogsPage",
);

// Admin Analytics
const AdminAnalyticsPage = page(
  () => import("./features/admin/pages/AdminAnalyticsPage"),
  "AdminAnalyticsPage",
);

// Admin Billing
const AdminBillingPage = lazy(
  () => import("./features/admin/pages/AdminBillingPage"),
);

// Admin Error Monitor
const AdminErrorMonitorPage = lazy(
  () => import("./features/admin/pages/AdminErrorMonitorPage"),
);

// Misc
const NotFoundPage = page(() => import("./pages/NotFoundPage"), "NotFoundPage");

const RecruiterApplicationRedirect = page(
  () => import("./pages/RecruiterApplicationRedirect"),
  "RecruiterApplicationRedirect",
);

const RecruiterJobRedirect = page(
  () => import("./pages/RecruiterApplicationRedirect"),
  "RecruiterJobRedirect",
);

const CandidateApplicationRedirect = page(
  () => import("./pages/RecruiterApplicationRedirect"),
  "CandidateApplicationRedirect",
);

function RealtimeSyncBridge() {
  useRealtimeSync();
  return null;
}

function AnalyticsTrackerBridge() {
  usePageTracker();
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <RealtimeSyncBridge />
        <AnalyticsTrackerBridge />
        <MaintenanceBanner />
        <PwaInstallBanner />

        <Toaster
          position="bottom-right"
          richColors
          closeButton
          visibleToasts={1}
          duration={2500}
        />

        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Marketing */}
            <Route path="/" element={<LandingPage />} />

            {/* Auth */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />

            <Route
              path="/oauth/callback/:provider"
              element={<OAuthCallbackPage />}
            />

            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Public jobs, companies and platform pages */}
            <Route element={<PublicLayout />}>
              <Route path="/jobs" element={<JobListingPage />} />
              <Route path="/jobs/:id" element={<JobDetailPage />} />

              <Route path="/companies" element={<CompaniesPage />} />

              <Route path="/companies/:id" element={<CompanyDetailPage />} />

              <Route path="/why-hiresphere" element={<WhyHireSpherePage />} />

              <Route path="/about" element={<AboutUsPage />} />

              {/* Public Career Page - No login required */}
              <Route path="/careers/:slug" element={<PublicCareerPage />} />

              {/* Public Reference Form - No login required */}
              <Route
                path="/references/:token"
                element={<PublicReferenceFormPage />}
              />

              {/* Public Outreach Reply - No login required */}
              <Route
                path="/outreach/reply/:token"
                element={<OutreachReplyPage />}
              />

              {/* Skill Graph */}
              <Route path="/skill-graph" element={<SkillGraphPage />} />

              {/* Salary Insights */}
              <Route path="/salary-insights" element={<SalaryInsightsPage />} />
            </Route>

            {/* Shared Interview Room: Recruiter & Candidate */}
            <Route
              element={<ProtectedRoute roles={["RECRUITER", "CANDIDATE"]} />}
            >
              <Route
                path="/interview-room/:interviewId"
                element={<InterviewRoomPage />}
              />
            </Route>

            {/* Candidate portal */}
            <Route element={<ProtectedRoute roles={["CANDIDATE"]} />}>
              <Route element={<CandidateLayout />}>
                {/* Candidate Onboarding */}
                <Route
                  path="/onboarding"
                  element={<CandidateOnboardingPage />}
                />

                <Route path="/dashboard" element={<DashboardPage />} />

                {/* <Route path="/jobs/:id/apply" element={<ApplyJobPage />} /> */}

                <Route path="/applications" element={<MyApplicationsPage />} />

                <Route
                  path="/applications/:id"
                  element={<CandidateApplicationRedirect />}
                />

                <Route path="/saved-jobs" element={<SavedJobsPage />} />
                <Route path="/profile" element={<CandidateProfilePage />} />
                <Route path="/support" element={<SupportHelpPage />} />
            <Route path="/settings" element={<SettingsPage />} />

                <Route path="/resume-builder" element={<ResumeBuilderPage />} />

                <Route path="/mock-interview" element={<MockInterviewPage />} />

                <Route path="/career-coach" element={<CareerCoachPage />} />

                <Route path="/assessments" element={<SkillAssessmentsPage />} />

                <Route path="/referrals" element={<ReferralsPage />} />
              </Route>
            </Route>

            {/* Applying to a job: focus layout */}
            <Route element={<ProtectedRoute roles={["CANDIDATE"]} />}>
              <Route element={<FocusLayout />}>
                <Route path="/jobs/:id/apply" element={<ApplyJobPage />} />
              </Route>
            </Route>

            {/* Recruiter / admin portal */}
            <Route element={<ProtectedRoute roles={["RECRUITER", "ADMIN"]} />}>
              <Route element={<RecruiterLayout />}>
                {/* Recruiter Onboarding */}
                <Route
                  path="/recruiter/onboarding"
                  element={<RecruiterOnboardingPage />}
                />

                {/* Recruiter Career Page Builder */}
                <Route
                  path="/recruiter/career-page"
                  element={<RecruiterCareerPageBuilder />}
                />

                {/* Recruiter Outreach */}
                <Route
                  path="/recruiter/outreach"
                  element={<RecruiterOutreachPage />}
                />

                <Route
                  path="/recruiter"
                  element={<Navigate to="/recruiter/dashboard" replace />}
                />

                <Route
                  path="/recruiter/dashboard"
                  element={<RecruiterDashboardPage />}
                />

                <Route path="/recruiter/jobs" element={<ManageJobsPage />} />

                <Route path="/recruiter/jobs/new" element={<PostJobPage />} />

                <Route
                  path="/recruiter/jobs/:id"
                  element={<RecruiterJobRedirect />}
                />

                <Route
                  path="/recruiter/jobs/:id/edit"
                  element={<PostJobPage />}
                />

                <Route
                  path="/recruiter/jobs/:id/pipeline"
                  element={<CandidatePipelinePage />}
                />

                <Route
                  path="/recruiter/applications/:id"
                  element={<RecruiterApplicationRedirect />}
                />

                <Route
                  path="/recruiter/candidates"
                  element={<AllCandidatesPage />}
                />

                <Route
                  path="/recruiter/interviews"
                  element={<RecruiterInterviewsPage />}
                />

                <Route
                  path="/recruiter/analytics"
                  element={<RecruiterAnalyticsPage />}
                />

                <Route
                  path="/recruiter/referrals"
                  element={<RecruiterReferralsPage />}
                />

                {/* Recruiter Webhooks */}
                <Route
                  path="/recruiter/webhooks"
                  element={<RecruiterWebhooksPage />}
                />

                <Route
                  path="/recruiter/company"
                  element={<RecruiterCompanyPage />}
                />

                <Route
                  path="/recruiter/accept-invite"
                  element={<AcceptTeamInvitePage />}
                />

                <Route path="/recruiter/support" element={<SupportHelpPage />} />
            <Route path="/recruiter/settings" element={<SettingsPage />} />
              </Route>
            </Route>

            {/* Admin console */}
            <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
              <Route element={<AdminLayout />}>
                <Route
                  path="/admin"
                  element={<Navigate to="/admin/dashboard" replace />}
                />

                <Route
                  path="/admin/dashboard"
                  element={<AdminDashboardPage />}
                />

                <Route
                  path="/admin/companies"
                  element={<AdminCompaniesPage />}
                />

                <Route
                  path="/admin/reports"
                  element={<AdminJobReportsPage />}
                />

                <Route path="/admin/users" element={<AdminUsersPage />} />

                <Route path="/admin/jobs" element={<AdminJobsPage />} />

                <Route
                  path="/admin/applications"
                  element={<AdminApplicationsPage />}
                />

                <Route path="/admin/ai" element={<AdminAiPage />} />

                <Route
                  path="/admin/audit-logs"
                  element={<AdminAuditLogsPage />}
                />

                <Route
                  path="/admin/email-logs"
                  element={<AdminEmailLogsPage />}
                />

                <Route path="/admin/outbox" element={<AdminOutboxPage />} />

                {/* Admin Analytics */}
                <Route
                  path="/admin/analytics"
                  element={<AdminAnalyticsPage />}
                />

                {/* Admin Billing */}
                <Route path="/admin/billing" element={<AdminBillingPage />} />

                {/* Admin Error Monitor */}
                <Route
                  path="/admin/support" element={<AdminSupportPage />} />
            <Route path="/admin/errors"
                  element={<AdminErrorMonitorPage />}
                />

                <Route path="/admin/settings" element={<SettingsPage />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
