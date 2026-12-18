import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Code2,
  Network,
  ShieldCheck,
  Sparkles,
  Video,
  XCircle,
  Zap,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const COMPARISON_ROWS = [
  {
    feature: "Skill Matching",
    legacy:
      "Rigid keyword filters (Next.js ≠ React, Postgres ≠ PostgreSQL → 0%)",
    hiresphere: "51-Node Skill Graph Ontology with alias & transferable credit",
  },
  {
    feature: "Technical Screening",
    legacy: "Scattered 3rd-party OA links with zero plagiarism visibility",
    hiresphere:
      "Built-in Proctored OA, Anti-Cheat Telemetry, Work-Sample Projects & Behavioral Profiles",
  },
  {
    feature: "Live Interviews",
    legacy: "Separate Zoom + Google Docs + manual interview notes",
    hiresphere:
      "WebRTC Video + Self-Hosted Java/Python/JS Sandbox + AI Transcript Debriefs",
  },
  {
    feature: "Candidate Visibility",
    legacy: "Black-hole applications and weeks of recruiter ghosting",
    hiresphere:
      "Real-time SSE stage updates, verified CTC ranges & transparent feedback",
  },
  {
    feature: "Offer & Closing",
    legacy: "Manual PDFs, email chains, and guessing offer acceptance",
    hiresphere:
      "5-Signal Offer Acceptance Predictor, Digital E-Sign, Passwordless References & Onboarding",
  },
];

const PILLARS = [
  {
    icon: Network,
    tone: "bg-indigo-50 text-indigo-600",
    title: "Ontology-Backed Skill Graph",
    desc: "Normalizes resume aliases and awards weighted transferable credit across related stacks so great engineers aren't rejected by naive string filters.",
    tag: "Explainable 1-Hop & 2-Hop Scoring",
  },
  {
    icon: ShieldCheck,
    tone: "bg-emerald-50 text-emerald-600",
    title: "Proctored & Fair Assessments",
    desc: "Combine Round 1 OAs with behavioral anti-cheat telemetry, Jaccard peer-overlap detection, take-home work-sample rubrics, and 5-axis work-style profiles.",
    tag: "Human-in-the-Loop Integrity",
  },
  {
    icon: Video,
    tone: "bg-violet-50 text-violet-600",
    title: "Live Rooms + AI Debriefs",
    desc: "Conduct peer-to-peer WebRTC interviews with an embedded Java 21 / Python 3 / JS code runner, structured scorecards, and .vtt/.srt AI debrief summaries.",
    tag: "Zero External Tools Needed",
  },
  {
    icon: Brain,
    tone: "bg-amber-50 text-amber-600",
    title: "Zero-PII AI Copilot",
    desc: "PII-redacted Gemini workflows power SSE Career Coaching, Resume Tailoring, Outreach Sequences, and Offer Closing Playbooks — all backed by deterministic fallbacks.",
    tag: "Privacy-First Architecture",
  },
  {
    icon: Code2,
    tone: "bg-sky-50 text-sky-600",
    title: "Real Engineering Signal",
    desc: "Evaluate real GitHub repositories, live demos, and architecture tradeoffs on a standardized 4-axis rubric instead of relying purely on memorized puzzles.",
    tag: "Work-Sample Rubrics",
  },
  {
    icon: Zap,
    tone: "bg-rose-50 text-rose-600",
    title: "Enterprise-Grade Security",
    desc: "Strict multi-tenant isolation, TOTP 2FA, Redis Lua sliding-window rate limiting, HMAC-SHA256 signed webhooks, and verified employers only.",
    tag: "Production Ready",
  },
];

const FAQS = [
  {
    q: "Is HireSphere free for candidates?",
    a: "Yes — 100% free forever. Job discovery, Skill Graph matching, AI Career Coach, Mock Interview delivery analytics, and real-time application tracking cost zero.",
  },
  {
    q: "How does Skill Graph matching differ from normal ATS?",
    a: "Traditional ATS checks exact strings. HireSphere maps canonical skills, aliases, and weighted relationships (IMPLIES, RELATED_TO, PREREQUISITE_OF) to compute transparent, explainable match lift.",
  },
  {
    q: "How are employers verified before posting jobs?",
    a: "Every company workspace goes through Admin verification before publishing live openings, ensuring zero agency spam and transparent compensation bands.",
  },
  {
    q: "Can hiring teams run their entire pipeline inside HireSphere?",
    a: "Yes — from branded /careers/:slug pages and automated outreach drips to OAs, work-sample projects, WebRTC coding interviews, offer prediction, reference checks, and post-hire onboarding.",
  },
];

export const WhyHireSpherePage: React.FC = () => {
  const { user } = useAuth();
  const primaryTo =
    user?.role === "RECRUITER" || user?.role === "ADMIN"
      ? "/recruiter/dashboard"
      : user
        ? "/dashboard"
        : "/register";
  const primaryLabel = user ? "Open Your Workspace" : "Get Started Free";

  return (
    <div className="mx-auto max-w-6xl space-y-16 pb-20 pt-4">
      {/* Hero */}
      <section className="mx-auto max-w-3xl space-y-5 pt-6 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-bold text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" />
          The HireSphere Standard · Unified Tech Hiring
        </span>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-5xl leading-tight">
          Replace 7 Fragmented Hiring Tools with{" "}
          <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 bg-clip-text text-transparent">
            One Transparent Platform
          </span>
        </h1>
        <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
          Legacy job boards leave candidates in the dark and force engineering
          teams to stitch together spreadsheets, OA platforms, Zoom, and email
          tools. HireSphere unifies the entire funnel with explainable AI and
          real engineering signal.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to={primaryTo}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-6 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
          >
            {primaryLabel} <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/skill-graph"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
          >
            Try Skill Graph Explorer
          </Link>
        </div>
      </section>

      {/* 6 Pillars */}
      <section className="space-y-8">
        <div className="mx-auto max-w-xl text-center space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Platform Architecture
          </p>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Built for High-Signal Engineering Teams
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4"
              >
                <div className="space-y-3">
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${p.tone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {p.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {p.desc}
                  </p>
                </div>
                <span className="inline-block w-fit rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                  {p.tag}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Comparison Table */}
      <section className="space-y-6">
        <div className="mx-auto max-w-xl text-center space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Side-by-Side
          </p>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Legacy Portals vs. HireSphere
          </h2>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Capability</th>
                  <th className="px-5 py-3.5">Traditional Portals</th>
                  <th className="px-5 py-3.5 text-indigo-700">HireSphere</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="hover:bg-slate-50/50">
                    <td className="px-5 py-4 font-bold text-slate-900">
                      {row.feature}
                    </td>
                    <td className="px-5 py-4 text-slate-500">
                      <span className="inline-flex items-start gap-1.5">
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                        {row.legacy}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      <span className="inline-flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        {row.hiresphere}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="space-y-6">
        <div className="mx-auto max-w-xl text-center space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Questions
          </p>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {FAQS.map((f) => (
            <div
              key={f.q}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2"
            >
              <h3 className="text-sm font-bold text-slate-900">{f.q}</h3>
              <p className="text-xs leading-relaxed text-slate-600">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default WhyHireSpherePage;
