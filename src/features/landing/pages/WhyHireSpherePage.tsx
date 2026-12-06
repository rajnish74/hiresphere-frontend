import React from "react";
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
  HelpCircle,
} from "lucide-react";

export const WhyHireSpherePage: React.FC = () => {
  const navigate = useNavigate();

  const comparisonRows = [
    {
      feature: "Application Status",
      traditional: "Ghosting & silent rejections; weeks of waiting in the dark",
      hiresphere:
        "Live status tracking: Applied, Shortlisted, Interview, Offer",
    },
    {
      feature: "Salary Transparency",
      traditional: "Vague 'Competitive / Best in industry' bait",
      hiresphere: "100% verified annual CTC ranges with zero fine-print",
    },
    {
      feature: "Application Route",
      traditional: "Resumes forwarded to 3rd-party consultancy agencies",
      hiresphere: "Direct delivery straight into employer ATS inbox",
    },
    {
      feature: "Resume Feedback",
      traditional: "Black-box keyword screening with zero visibility",
      hiresphere: "Instant AI match score with transparent skill gap analysis",
    },
    {
      feature: "Apply Experience",
      traditional: "Re-filling 20 fields and answering repetitious forms",
      hiresphere: "1-Click verified apply with unified candidate profile",
    },
  ];

  const pillars = [
    {
      icon: <Zap className="w-6 h-6 text-primary-600" />,
      bg: "bg-primary-50 border-primary-100",
      title: "Direct Employer Delivery",
      desc: "Zero agency middlemen. When you submit your application on HireSphere, your candidate profile is delivered directly to the company's verified hiring manager dashboard.",
      metric: "0 Third-Party Agencies",
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-emerald-600" />,
      bg: "bg-emerald-50 border-emerald-100",
      title: "100% Verified Packages",
      desc: "Every job opening published on HireSphere has an audited salary band and work arrangement. Candidates never have to guess compensation before spending time interviewing.",
      metric: "100% Transparent CTC",
    },
    {
      icon: <Clock className="w-6 h-6 text-violet-600" />,
      bg: "bg-violet-50 border-violet-100",
      title: "Live Status Tracking",
      desc: "Every stage change on your application reaches you by email and in-app notification, so you are never left guessing.",
      metric: "Email + in-app alerts",
    },
    {
      icon: <Sparkles className="w-6 h-6 text-blue-600" />,
      bg: "bg-blue-50 border-blue-100",
      title: "Skill Match Scoring",
      desc: "We compare the skills on your profile with each job’s requirements and show the overlap as a match score before you apply.",
      metric: "Instant Skill Match",
    },
  ];

  const faqs = [
    {
      q: "Is HireSphere completely free for job seekers?",
      a: "Yes, 100% free forever. Candidates can search openings, apply with verified profiles, track application timelines, and use our AI ATS review tools with zero subscription fees.",
    },
    {
      q: "How does HireSphere prevent recruiter ghosting?",
      a: "Employers on HireSphere commit to a transparent hiring process. Applications transition through standard status steps (Applied, In Review, Shortlisted, Interview, Closed) so candidates are never left guessing.",
    },
    {
      q: "Can I withdraw an active application?",
      a: "Yes. From your 'My Applications' tracker, you can withdraw an application at any stage before final decision, instantly releasing your profile and notifying the recruiter.",
    },
    {
      q: "How are employers verified on HireSphere?",
      a: "Our compliance team audits employer corporate domains, registered company credentials, and compensation bands before granting Verified Employer status.",
    },
  ];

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
          Legacy job boards are plagued with recruiter ghosting, misleading
          salary ranges, and endless consultancy middlemen. HireSphere was
          engineered from day one to replace guesswork with clarity, direct
          pipelines, and verified transparency.
        </p>

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => navigate("/jobs")}
            className="h-11 px-6 text-xs font-bold bg-primary-600 hover:bg-primary-700 text-white rounded-xl shadow-md shadow-primary-600/20 transition-all cursor-pointer flex items-center gap-2"
          >
            <span>Explore Verified Openings</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => navigate("/companies")}
            className="h-11 px-5 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-xl transition-all cursor-pointer"
          >
            Browse Verified Companies
          </button>
        </div>
      </section>

      {/* 2. Platform Comparison Matrix */}
      <section className="space-y-6">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h2 className="text-xs font-bold text-primary-600 uppercase tracking-widest">
            Radical Transparency
          </h2>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            The Traditional Way vs The HireSphere Standard
          </p>
        </div>

        <Card className="overflow-hidden shadow-xs border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-4 px-6 w-1/4">Recruitment Dimension</th>
                  <th className="py-4 px-6 w-3/8 text-slate-400">
                    Legacy Job Portals
                  </th>
                  <th className="py-4 px-6 w-3/8 text-primary-700 bg-primary-50/50">
                    The HireSphere Standard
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
                      <div className="flex items-start gap-2 text-slate-500">
                        <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                        <span>{row.traditional}</span>
                      </div>
                    </td>

                    <td className="py-4 px-6 font-semibold text-slate-800 bg-primary-50/20">
                      <div className="flex items-start gap-2 text-primary-950 font-bold">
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

      {/* 3. The 4 Fundamental Pillars */}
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
              <div className="flex items-center justify-between">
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

      {/* 4. Live Platform Metrics Strip */}
      <section className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-primary-900 via-primary-950 to-slate-950 text-white shadow-xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="space-y-1">
            <p className="text-3xl sm:text-4xl font-black text-primary-400">
              100%
            </p>
            <p className="text-xs text-primary-200 font-medium">
              Verified CTC Packages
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
            <p className="text-3xl sm:text-4xl font-black text-amber-400">
              ~48 hrs
            </p>
            <p className="text-xs text-amber-200 font-medium">
              Avg Recruiter Turnaround
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-3xl sm:text-4xl font-black text-violet-400">
              3x
            </p>
            <p className="text-xs text-violet-200 font-medium">
              Higher Shortlist Rate
            </p>
          </div>
        </div>
      </section>

      {/* 5. Frequently Asked Questions */}
      <section className="space-y-8 max-w-4xl mx-auto">
        <div className="text-center space-y-2">
          <h2 className="text-xs font-bold text-primary-600 uppercase tracking-widest">
            Common Questions
          </h2>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Frequently Asked Questions
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <Card
              key={idx}
              className="p-5 sm:p-6 space-y-2 bg-white border-slate-200 shadow-xs"
            >
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-primary-600 shrink-0" />
                {faq.q}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-6 font-normal">
                {faq.a}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* 6. Bottom Call to Action Banner */}
      <section className="p-8 sm:p-12 rounded-3xl bg-gradient-to-tr from-primary-600 via-primary-700 to-violet-700 text-white text-center space-y-6 shadow-xl">
        <div className="max-w-xl mx-auto space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Ready for a better, transparent hiring experience?
          </h2>
          <p className="text-xs sm:text-sm text-primary-100 font-normal">
            Join thousands of software engineers tracking applications directly
            with verified tech employers.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3">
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
