import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import {
  Sparkles,
  ShieldCheck,
  Zap,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronDown,
  Users,
  Briefcase,
  Code2,
  FileSearch,
  MessageSquare,
  CalendarCheck,
  Send,
  Layers,
} from "lucide-react";

type FlowMode = "candidate" | "recruiter";

export const WhyHireSpherePage: React.FC = () => {
  const navigate = useNavigate();
  const [flowMode, setFlowMode] = useState<FlowMode>("candidate");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const comparisonRows = [
    {
      feature: "Application Status",
      traditional: "Silent rejections & weeks of waiting in the dark",
      hiresphere:
        "Live stage tracking (Applied, Shortlisted, Interview, Offer) with email & in-app alerts",
    },
    {
      feature: "Salary Transparency",
      traditional: "Vague 'Competitive / Best in industry' ranges",
      hiresphere: "Structured annual CTC bands visible before you apply",
    },
    {
      feature: "Application Route",
      traditional: "Resumes forwarded to third-party consultancies",
      hiresphere: "Direct delivery straight into the hiring team's ATS inbox",
    },
    {
      feature: "Resume & AI Privacy",
      traditional: "Black-box keyword filters with zero explanation",
      hiresphere:
        "PII-redacted AI resume parsing, ATS review & transparent skill-overlap scores",
    },
    {
      feature: "Technical Interviews",
      traditional: "Juggling 4 separate links, docs & code editors",
      hiresphere:
        "Built-in Interview Room with live coding & AI-assisted interview kits",
    },
    {
      feature: "Interview Prep",
      traditional: "Generic external prep scattered across sites",
      hiresphere:
        "Role-specific AI Career Coach (streaming) & mock interview practice",
    },
    {
      feature: "Apply Experience",
      traditional: "Re-typing 20+ profile fields on every portal",
      hiresphere: "1-click apply using a single verified candidate profile",
    },
    {
      feature: "Recruiter Workflow",
      traditional: "Spreadsheet tracking with zero automation",
      hiresphere:
        "Kanban pipeline, team seat quotas, audit logs & HTTPS-enforced webhooks",
    },
  ];

  const candidateFlow = [
    {
      step: "01",
      icon: <FileSearch className="w-5 h-5 text-primary-600" />,
      title: "Upload PDF & Auto-Fill",
      desc: "Upload your resume once. Personal contact details are redacted locally before AI extracts your skills, experience, education, and projects for review.",
    },
    {
      step: "02",
      icon: <Sparkles className="w-5 h-5 text-violet-600" />,
      title: "Check Match Score & Gaps",
      desc: "See exactly which required skills you match and what's missing before spending time applying—no hidden black-box scoring.",
    },
    {
      step: "03",
      icon: <Send className="w-5 h-5 text-emerald-600" />,
      title: "1-Click Apply & Track Live",
      desc: "Submit directly to the employer's ATS and track every status change in real time through email and in-app notifications.",
    },
    {
      step: "04",
      icon: <Code2 className="w-5 h-5 text-amber-600" />,
      title: "Prep & Join Interview Room",
      desc: "Practice with the AI Career Coach and join scheduled rounds inside the built-in Interview Room with integrated coding support.",
    },
  ];

  const recruiterFlow = [
    {
      step: "01",
      icon: <Briefcase className="w-5 h-5 text-primary-600" />,
      title: "Publish Structured Roles",
      desc: "Post jobs with explicit skill tags, CTC ranges, and work modes. Publishing automatically respects your company's active plan quotas.",
    },
    {
      step: "02",
      icon: <Layers className="w-5 h-5 text-violet-600" />,
      title: "Manage ATS Pipeline",
      desc: "Review applicants in Kanban or list view, invite teammates with role-based permissions, and keep every decision recorded in audit logs.",
    },
    {
      step: "03",
      icon: <MessageSquare className="w-5 h-5 text-emerald-600" />,
      title: "Generate Interview Kits",
      desc: "Create tailored technical and behavioral questions per candidate, then run interviews inside the shared Interview Room.",
    },
    {
      step: "04",
      icon: <CalendarCheck className="w-5 h-5 text-amber-600" />,
      title: "Extend Offers & Sync Events",
      desc: "Move finalists to Offer and automatically notify external tools using signed, HTTPS-enforced webhooks with SSRF protection.",
    },
  ];

  const pillars = [
    {
      icon: <Zap className="w-6 h-6 text-primary-600" />,
      bg: "bg-primary-50 border-primary-100",
      title: "Direct Employer Delivery",
      desc: "Zero agency middlemen. Applications go directly into the company's recruiter dashboard so communication stays fast, direct, and technical.",
      metric: "0 Agency Middlemen",
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-emerald-600" />,
      bg: "bg-emerald-50 border-emerald-100",
      title: "Privacy-First AI Pipeline",
      desc: "Emails, phones, and contact info are redacted before resume text reaches Gemini, backed by strict rate limits, daily token quotas, and circuit breakers.",
      metric: "PII-Redacted AI",
    },
    {
      icon: <Clock className="w-6 h-6 text-violet-600" />,
      bg: "bg-violet-50 border-violet-100",
      title: "Real-Time Status Visibility",
      desc: "Every application transition triggers notifications via email and in-app alerts, keeping candidates informed from submission to final decision.",
      metric: "Email + In-App Alerts",
    },
    {
      icon: <Code2 className="w-6 h-6 text-blue-600" />,
      bg: "bg-blue-50 border-blue-100",
      title: "End-to-End Engineering Tools",
      desc: "Beyond listing jobs, HireSphere integrates resume parsing, skill-gap matching, career coaching, live coding interviews, and recruiter webhooks.",
      metric: "All-in-One Workspace",
    },
  ];

  const faqs = [
    {
      q: "Is HireSphere free for candidates?",
      a: "Yes. Candidates can browse openings, build profiles, parse resumes, check match scores, apply, track application statuses, and use the AI prep features at no cost.",
    },
    {
      q: "How is my resume data protected when using AI features?",
      a: "Before resume text is sent to Gemini for parsing or ATS review, HireSphere runs a server-side PII redactor to strip sensitive contact details. Uploaded PDFs are stored persistently in PostgreSQL rather than temporary disk storage.",
    },
    {
      q: "How does HireSphere reduce recruiter ghosting?",
      a: "Every application follows explicit lifecycle stages (Applied, In Review, Shortlisted, Interview, Offer/Rejected/Withdrawn). Each change automatically notifies the candidate by email and in-app notification.",
    },
    {
      q: "Can I run code during interviews?",
      a: "Yes, HireSphere includes a dedicated Interview Room designed for live technical interviews. Code execution is isolated behind configurable execution modes (local sandboxed, remote runner, or disabled in strict production setups).",
    },
    {
      q: "How does security work for webhooks and recruiter accounts?",
      a: "Accounts support JWT with rotating refresh tokens, OAuth2 (Google/GitHub), MFA, and proxy-aware rate limiting. Outgoing webhooks enforce HTTPS in production and validate target hosts to block SSRF attacks.",
    },
    {
      q: "Can I withdraw an active application?",
      a: "Yes. From your My Applications tracker, you can withdraw any active application before a final decision is recorded, immediately updating the recruiter's pipeline.",
    },
  ];

  const activeSteps = flowMode === "candidate" ? candidateFlow : recruiterFlow;

  return (
    <div className="space-y-16 max-w-7xl mx-auto pb-20 pt-4">
      {/* 1. Hero Section */}
      <section className="text-center space-y-6 pt-6 sm:pt-10 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-50 border border-primary-100 text-primary-700 text-xs font-bold shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-primary-600" />
          <span>The HireSphere Standard • Engineering-First Hiring</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.15]">
          Why Tech Hiring Needs a{" "}
          <span className="bg-gradient-to-r from-primary-600 to-violet-600 bg-clip-text text-transparent">
            Transparent Standard
          </span>
        </h1>

        <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
          Legacy job boards scatter hiring across emails, spreadsheets, and
          opaque filters. HireSphere unifies transparent job discovery,
          privacy-first AI workflows, live interviews, and a structured ATS into
          one platform.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={() => navigate("/jobs")}
            className="h-11 px-6 text-xs font-bold bg-primary-600 hover:bg-primary-700 text-white rounded-xl shadow-md shadow-primary-600/20 transition-all cursor-pointer flex items-center gap-2"
          >
            <span>Explore Openings</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => navigate("/about")}
            className="h-11 px-5 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-xl transition-all cursor-pointer"
          >
            Explore Architecture & Story
          </button>
        </div>
      </section>

      {/* 2. Interactive How It Works Flow */}
      <section className="space-y-8">
        <div className="text-center space-y-4 max-w-xl mx-auto">
          <div className="space-y-2">
            <h2 className="text-xs font-bold text-primary-600 uppercase tracking-widest">
              How It Works
            </h2>
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              From First Click to Final Offer
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-2xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setFlowMode("candidate")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                flowMode === "candidate"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Candidate Journey</span>
            </button>
            <button
              type="button"
              onClick={() => setFlowMode("recruiter")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                flowMode === "recruiter"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Recruiter Workflow</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {activeSteps.map((item) => (
            <Card
              key={item.step}
              className="p-6 space-y-3 bg-white border-slate-200 shadow-xs hover:border-primary-200 transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center">
                  {item.icon}
                </div>
                <span className="text-xs font-black text-slate-300">
                  {item.step}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {item.desc}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* 3. Platform Comparison Matrix */}
      <section className="space-y-6">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h2 className="text-xs font-bold text-primary-600 uppercase tracking-widest">
            Side-by-Side
          </h2>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Legacy Job Boards vs HireSphere
          </p>
        </div>

        <Card className="overflow-hidden shadow-xs border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-4 px-6 w-1/4">Dimension</th>
                  <th className="py-4 px-6 w-3/8 text-slate-400">
                    Legacy Job Portals
                  </th>
                  <th className="py-4 px-6 w-3/8 text-primary-700 bg-primary-50/50">
                    HireSphere
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {comparisonRows.map((row, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="py-4 px-6 font-bold text-slate-900">
                      {row.feature}
                    </td>

                    <td className="py-4 px-6 text-slate-500 font-medium">
                      <div className="flex items-start gap-2">
                        <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                        <span>{row.traditional}</span>
                      </div>
                    </td>

                    <td className="py-4 px-6 text-primary-950 font-semibold bg-primary-50/20">
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{row.hiresphere}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* 4. Four Pillars */}
      <section className="space-y-8">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h2 className="text-xs font-bold text-primary-600 uppercase tracking-widest">
            Core Architecture
          </h2>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Four Pillars Built for Engineers
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pillars.map((pillar, idx) => (
            <Card
              key={idx}
              className="p-6 sm:p-8 space-y-4 shadow-xs bg-white border-slate-200 hover:border-primary-200 hover:shadow-lg transition-all"
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`w-12 h-12 rounded-2xl ${pillar.bg} flex items-center justify-center shadow-2xs`}
                >
                  {pillar.icon}
                </div>

                <span className="text-xs font-extrabold text-primary-700 bg-primary-50 border border-primary-100 px-3 py-1 rounded-full">
                  {pillar.metric}
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-bold text-slate-900">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  {pillar.desc}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* 5. Verifiable Platform Specs Strip */}
      <section className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-primary-900 via-primary-950 to-slate-950 text-white shadow-xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="space-y-1">
            <p className="text-3xl sm:text-4xl font-black text-primary-400">
              4
            </p>
            <p className="text-xs text-primary-200 font-medium">
              Dedicated Portals
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-3xl sm:text-4xl font-black text-emerald-400">
              0
            </p>
            <p className="text-xs text-emerald-200 font-medium">
              Agency Middlemen
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-3xl sm:text-4xl font-black text-amber-400">57</p>
            <p className="text-xs text-amber-200 font-medium">
              Versioned DB Migrations
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-3xl sm:text-4xl font-black text-violet-400">
              PII-Safe
            </p>
            <p className="text-xs text-violet-200 font-medium">
              Redacted AI Pipeline
            </p>
          </div>
        </div>
      </section>

      {/* 6. Collapsible FAQ */}
      <section className="space-y-8 max-w-4xl mx-auto">
        <div className="text-center space-y-2">
          <h2 className="text-xs font-bold text-primary-600 uppercase tracking-widest">
            Common Questions
          </h2>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Frequently Asked Questions
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <Card
                key={idx}
                className="bg-white border-slate-200 shadow-xs overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-5 sm:p-6 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-slate-50/70 transition-colors"
                >
                  <span className="text-sm font-bold text-slate-900">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                      isOpen ? "rotate-180 text-primary-600" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-0 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                    <p className="pt-4">{faq.a}</p>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </section>

      {/* 7. Bottom Call to Action Banner */}
      <section className="p-8 sm:p-12 rounded-3xl bg-gradient-to-tr from-primary-600 via-primary-700 to-violet-700 text-white text-center space-y-6 shadow-xl">
        <div className="max-w-xl mx-auto space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Ready for a clearer, smarter hiring experience?
          </h2>
          <p className="text-xs sm:text-sm text-primary-100 font-normal">
            Explore open roles or create a free account to try the candidate
            profile, AI match tools, and ATS pipeline yourself.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => navigate("/jobs")}
            className="h-11 px-6 text-xs font-bold bg-white text-primary-700 hover:bg-slate-100 rounded-xl shadow-md transition-colors cursor-pointer"
          >
            Explore Openings
          </button>

          <button
            onClick={() => navigate("/register")}
            className="h-11 px-5 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/30 rounded-xl transition-colors cursor-pointer"
          >
            Create Free Account
          </button>
        </div>
      </section>
    </div>
  );
};
