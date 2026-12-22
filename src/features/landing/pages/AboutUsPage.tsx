import React from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import {
  Sparkles,
  ShieldCheck,
  Target,
  Heart,
  Code2,
  MapPin,
  ArrowRight,
  Cpu,
  Lock,
  Layers,
  Users,
  Terminal,
  ExternalLink,
  CheckCircle2,
  GitBranch,
} from "lucide-react";

export const AboutUsPage: React.FC = () => {
  const navigate = useNavigate();

  const values = [
    {
      icon: <ShieldCheck className="w-6 h-6 text-primary-600" />,
      title: "Radical Transparency",
      desc: "Every job opening encourages clear CTC bands, role expectations, and work arrangements upfront—no vague 'competitive salary' fine print.",
    },
    {
      icon: <Heart className="w-6 h-6 text-rose-500" />,
      title: "Candidate Dignity",
      desc: "Applications move through explicit stages (Applied, Shortlisted, Interview, Offer, Closed) with email and in-app updates so candidates aren't left guessing.",
    },
    {
      icon: <Target className="w-6 h-6 text-emerald-600" />,
      title: "Direct Engineering Pipelines",
      desc: "Zero commission-driven recruitment agencies. Applications land directly in the hiring team's ATS workspace for faster, technical evaluation.",
    },
    {
      icon: <Lock className="w-6 h-6 text-violet-600" />,
      title: "Privacy-First AI",
      desc: "Before any resume text is sent to Gemini for parsing, ATS review, or match explanations, personal contact details (PII) are redacted locally on the server.",
    },
  ];

  const milestones = [
    {
      step: "01 • The Problem",
      title: "Hiring Felt Like a Black Hole",
      desc: "Applying across legacy job boards meant re-filling repetitive forms, guessing compensation bands, getting filtered by opaque keyword matching, and hearing nothing back.",
    },
    {
      step: "02 • The Design",
      title: "One Platform, Four Dedicated Portals",
      desc: "HireSphere was architected as a single, clean full-stack system uniting Public discovery, Candidate workflows, Recruiter ATS pipelines, and Admin governance.",
    },
    {
      step: "03 • Today",
      title: "Production-Minded Engineering Showcase",
      desc: "Built end-to-end with 57 versioned database migrations, AI-powered workflows with resilience guardrails, live coding interviews, and hardened API security.",
    },
  ];

  const candidateFeatures = [
    "Unified profile with 1-click apply & live status tracker",
    "AI Resume Parser (PDF -> structured profile) with PII redaction",
    "ATS review & explainable skill-gap match scores",
    "AI Career Coach (streaming chat) & mock interview prep",
    "Built-in Resume Builder, Salary Insights & Referrals",
  ];

  const recruiterFeatures = [
    "Multi-stage ATS pipeline with Kanban & list views",
    "AI-generated interview kits & structured candidate scoring",
    "Live Interview Room with collaborative code execution",
    "Team collaboration with role-based seat & plan quotas",
    "HTTPS-enforced webhooks with SSRF protection & audit logs",
  ];

  const stack = [
    {
      name: "Java 21 & Spring Boot 4",
      detail: "Modular monolith with virtual threads & clean REST APIs",
    },
    {
      name: "PostgreSQL & Flyway",
      detail: "57 versioned migrations + BYTEA persistent PDF storage",
    },
    {
      name: "Redis & Apache Kafka",
      detail: "Sliding-window rate limiting, caching & async event pipeline",
    },
    {
      name: "React 19 & TypeScript",
      detail: "Vite, Tailwind CSS v4 & TanStack Query v5 architecture",
    },
    {
      name: "Gemini AI + Resilience",
      detail: "Structured JSON output, PII redaction & circuit breaker",
    },
    {
      name: "Security Hardening",
      detail: "JWT + rotating refresh tokens, OAuth2, MFA & proxy-aware limits",
    },
    {
      name: "Docker & CI/CD",
      detail: "Containerized prod builds with automated Maven verification",
    },
    {
      name: "Prometheus & Grafana",
      detail: "Token-protected Actuator metrics & structured JSON logging",
    },
  ];

  return (
    <div className="space-y-16 max-w-7xl mx-auto pb-20 pt-4">
      {/* 1. Hero Section */}
      <section className="text-center space-y-6 pt-6 sm:pt-10 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-50 border border-primary-100 text-primary-700 text-xs font-bold shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-primary-600" />
          <span>About HireSphere • Mission, Product & Architecture</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.15]">
          Re-engineering Tech Hiring from{" "}
          <span className="bg-gradient-to-r from-primary-600 to-violet-600 bg-clip-text text-transparent">
            First Principles
          </span>
        </h1>

        <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
          HireSphere is an engineering-first recruitment platform designed to
          replace opaque job boards with transparent pipelines, privacy-first AI
          tools, and a complete end-to-end ATS experience.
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
            onClick={() => navigate("/why-hiresphere")}
            className="h-11 px-5 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-xl transition-all cursor-pointer"
          >
            See Why HireSphere
          </button>
        </div>
      </section>

      {/* 2. Story & Journey */}
      <section className="space-y-8">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h2 className="text-xs font-bold text-primary-600 uppercase tracking-widest">
            Our Journey
          </h2>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Why HireSphere Was Built
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {milestones.map((item, idx) => (
            <Card
              key={idx}
              className="p-6 sm:p-8 space-y-3 bg-white border-slate-200 shadow-xs relative overflow-hidden"
            >
              <div className="text-xs font-extrabold text-primary-600 uppercase tracking-wider bg-primary-50 px-3 py-1 rounded-full w-fit">
                {item.step}
              </div>
              <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                {item.desc}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* 3. What's Inside the Platform */}
      <section className="space-y-8">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h2 className="text-xs font-bold text-primary-600 uppercase tracking-widest">
            Product Scope
          </h2>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Built for Both Sides of the Interview Table
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 sm:p-8 space-y-5 bg-white border-slate-200 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-primary-50 border border-primary-100 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  For Candidates
                </h3>
                <p className="text-xs text-slate-500">
                  Preparation, discovery & transparent tracking
                </p>
              </div>
            </div>
            <ul className="space-y-3">
              {candidateFeatures.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-6 sm:p-8 space-y-5 bg-white border-slate-200 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-violet-50 border border-violet-100 flex items-center justify-center">
                <Terminal className="w-5 h-5 text-violet-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  For Recruiters & Teams
                </h3>
                <p className="text-xs text-slate-500">
                  Structured ATS pipelines & technical evaluation
                </p>
              </div>
            </div>
            <ul className="space-y-3">
              {recruiterFeatures.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-violet-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      {/* 4. Core Principles */}
      <section className="space-y-8">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h2 className="text-xs font-bold text-primary-600 uppercase tracking-widest">
            What We Stand For
          </h2>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Core Engineering & Product Principles
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {values.map((val, idx) => (
            <Card
              key={idx}
              className="p-6 sm:p-8 space-y-3 bg-white border-slate-200 hover:border-primary-200 hover:shadow-lg transition-all"
            >
              <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center shadow-2xs">
                {val.icon}
              </div>
              <h3 className="text-lg font-bold text-slate-900">{val.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                {val.desc}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* 5. Engineering & Technology Stack */}
      <section className="p-8 sm:p-10 rounded-3xl bg-slate-900 text-white shadow-xl space-y-6">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 text-primary-400 text-xs font-bold uppercase tracking-wider">
            <Code2 className="w-4 h-4" />
            <span>Modular Monolith Architecture</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Engineered for Reliability, Security & Maintainability
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 font-normal leading-relaxed">
            Instead of premature microservice complexity, HireSphere is built as
            a clean Spring Boot modular monolith with strict domain boundaries,
            resilient AI integration, and production-grade security controls.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-800 text-xs">
          {stack.map((item) => (
            <div
              key={item.name}
              className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1.5"
            >
              <p className="font-bold text-white flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-primary-400 shrink-0" />
                <span>{item.name}</span>
              </p>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Built By & Contact */}
      <section className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-xs font-bold text-primary-600 uppercase tracking-widest">
            The Builder
          </h2>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Designed & Engineered by Rajnish Kushwaha
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Card className="p-6 space-y-3 bg-white border-slate-200 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shadow-2xs">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Java Full-Stack Developer
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              B.Tech CSE student focused on Java 21, Spring Boot, distributed
              backend systems, PostgreSQL, Redis, Kafka, React, and practical AI
              product engineering.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1">
              <MapPin className="w-3.5 h-3.5 text-primary-600" />
              <span>Noida, Uttar Pradesh, India</span>
            </div>
          </Card>

          <Card className="p-6 space-y-3 bg-white border-slate-200 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center shadow-2xs">
              <GitBranch className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Source Code & Collaboration
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Explore the repositories, architecture notes, and ongoing
              engineering updates on GitHub.
            </p>
            <a
              href="https://github.com/rajnish74"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-600 hover:text-primary-700 pt-1"
            >
              <span>github.com/rajnish74</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </Card>
        </div>
      </section>

      {/* 7. Bottom Call to Action */}
      <section className="p-8 sm:p-12 rounded-3xl bg-gradient-to-tr from-primary-600 via-primary-700 to-violet-700 text-white text-center space-y-6 shadow-xl">
        <div className="max-w-xl mx-auto space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Experience hiring the way it should be.
          </h2>
          <p className="text-xs sm:text-sm text-primary-100 font-normal">
            Explore open roles, test the AI resume & match workflows, or create
            a free account to experience both Candidate and Recruiter portals.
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
