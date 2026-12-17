import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { HireSphereLogo } from "@/components/common/HireSphereLogo";
import { useAuth } from "@/context/AuthContext";

interface FooterColumn {
  title: string;
  links: { to: string; label: string }[];
}

const PUBLIC_COLUMNS: FooterColumn[] = [
  {
    title: "For Candidates",
    links: [
      { to: "/jobs", label: "Find Jobs" },
      { to: "/companies", label: "Browse Companies" },
      { to: "/skill-graph", label: "Skill Graph Explorer" },
      { to: "/register", label: "Create Free Profile" },
    ],
  },
  {
    title: "For Employers",
    links: [
      { to: "/register?role=recruiter", label: "Post a Job" },
      { to: "/login", label: "Employer Sign In" },
      { to: "/why-hiresphere", label: "Hiring Pipeline & AI" },
    ],
  },
  {
    title: "Company",
    links: [
      { to: "/about", label: "About HireSphere" },
      { to: "/why-hiresphere", label: "Why HireSphere" },
      { to: "/login", label: "Sign In" },
    ],
  },
];

const CANDIDATE_COLUMNS: FooterColumn[] = [
  {
    title: "Your Job Search",
    links: [
      { to: "/dashboard", label: "Dashboard" },
      { to: "/jobs", label: "Find Jobs" },
      { to: "/applications", label: "My Applications" },
      { to: "/saved-jobs", label: "Saved Jobs" },
    ],
  },
  {
    title: "AI & Prep Tools",
    links: [
      { to: "/resume-builder", label: "Resume Studio" },
      { to: "/mock-interview", label: "Mock Interview" },
      { to: "/assessments", label: "Skill Tests" },
      { to: "/skill-graph", label: "Skill Graph Explorer" },
    ],
  },
  {
    title: "Platform",
    links: [
      { to: "/companies", label: "Browse Companies" },
      { to: "/profile", label: "Profile & Resume" },
      { to: "/settings", label: "Account Settings" },
      { to: "/about", label: "About HireSphere" },
    ],
  },
];

const RECRUITER_COLUMNS: FooterColumn[] = [
  {
    title: "Hiring Workspace",
    links: [
      { to: "/recruiter/dashboard", label: "Employer Dashboard" },
      { to: "/recruiter/jobs", label: "Manage Jobs" },
      { to: "/recruiter/candidates", label: "All Candidates" },
      { to: "/recruiter/interviews", label: "Interviews" },
    ],
  },
  {
    title: "Automation & Insights",
    links: [
      { to: "/recruiter/outreach", label: "Outreach Sequences" },
      { to: "/recruiter/analytics", label: "Hiring Analytics" },
      { to: "/recruiter/company", label: "Company & Brand" },
      { to: "/skill-graph", label: "Skill Graph Explorer" },
    ],
  },
  {
    title: "Platform",
    links: [
      { to: "/recruiter/settings", label: "Workspace Settings" },
      { to: "/why-hiresphere", label: "Why HireSphere" },
      { to: "/about", label: "About HireSphere" },
    ],
  },
];

export const LandingFooter: React.FC = () => {
  const { user } = useAuth();
  const isRecruiter = user?.role === "RECRUITER" || user?.role === "ADMIN";
  const isCandidate = Boolean(user) && !isRecruiter;

  const columns = isRecruiter
    ? RECRUITER_COLUMNS
    : isCandidate
      ? CANDIDATE_COLUMNS
      : PUBLIC_COLUMNS;

  const primaryCta = isRecruiter
    ? { to: "/recruiter/dashboard", label: "Employer Dashboard" }
    : isCandidate
      ? { to: "/dashboard", label: "Go to Dashboard" }
      : { to: "/jobs", label: "Explore Jobs" };

  const secondaryCta = isRecruiter
    ? { to: "/recruiter/jobs/new", label: "Post a New Job" }
    : isCandidate
      ? { to: "/jobs", label: "Browse Open Roles" }
      : { to: "/register?role=recruiter", label: "Start Hiring" };

  return (
    <footer className="relative overflow-hidden border-t border-slate-800 bg-slate-950 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/60 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 p-6 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              AI-Assisted Hiring · Verified Tech Teams
            </div>
            <h2 className="text-base font-bold text-white sm:text-lg">
              {isRecruiter
                ? "Manage your pipelines, assessments, and offers in one place."
                : isCandidate
                  ? "Track your applications, prep with AI, and discover verified roles."
                  : "Hire faster with structured signal — or find your next engineering role."}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to={primaryCta.to}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-900 transition hover:bg-slate-100"
            >
              {primaryCta.label} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to={secondaryCta.to}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/40 bg-indigo-500/15 px-4 py-2 text-xs font-bold text-indigo-200 transition hover:bg-indigo-500/25"
            >
              {secondaryCta.label}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <HireSphereLogo size="md" theme="dark" />
            <p className="max-w-sm text-xs leading-relaxed text-slate-400">
              HireSphere unifies job discovery, ontology-backed skill matching,
              proctored assessments, live coding interviews, and transparent
              hiring pipelines for verified engineering teams.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                All Systems Operational
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300">
                <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
                Verified Employers Only
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            {columns.map((col) => (
              <nav key={col.title} aria-label={col.title} className="space-y-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                  {col.title}
                </h3>
                <ul className="space-y-2.5 text-xs text-slate-400">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        to={l.to}
                        className="transition-colors hover:text-white"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-800/80 pt-6 text-[11px] text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} HireSphere Technologies. All rights
            reserved.
          </p>
          <p className="text-slate-400">
            Zero-PII AI Pipeline · Transparent Candidate Status · TOTP 2FA
            Secured
          </p>
        </div>
      </div>
    </footer>
  );
};
