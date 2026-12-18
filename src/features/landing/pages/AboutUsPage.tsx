import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Cpu,
  Heart,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";

const VALUES = [
  {
    icon: ShieldCheck,
    tone: "bg-indigo-50 text-indigo-600",
    title: "Radical Transparency",
    desc: "Every role on HireSphere discloses verified CTC ranges, work mode, and real-time stage transitions — zero hidden fine print.",
  },
  {
    icon: Heart,
    tone: "bg-rose-50 text-rose-600",
    title: "Candidate Respect",
    desc: "Applicants deserve clarity and closure. Real-time notifications, skill-gap tips, and AI mock prep turn job hunting into measurable growth.",
  },
  {
    icon: Target,
    tone: "bg-emerald-50 text-emerald-600",
    title: "Direct Engineering Signal",
    desc: "No third-party agency spam. Candidates connect straight with verified hiring teams through practical work-samples and live coding rooms.",
  },
  {
    icon: Cpu,
    tone: "bg-violet-50 text-violet-600",
    title: "Explainable AI & Privacy",
    desc: "PII is redacted before every AI call, match scores show exact Skill Graph reasoning, and deterministic fallbacks ensure reliability.",
  },
];

const JOURNEY = [
  {
    step: "01 · The Problem",
    title: "Hiring Was Broken for Both Sides",
    desc: "Strong engineers were filtered out by naive keyword scanners and ghosted for weeks, while recruiters drowned in disconnected tools.",
  },
  {
    step: "02 · First-Principles Architecture",
    title: "One Modular Platform",
    desc: "We engineered an end-to-end hiring engine uniting ATS pipelines, Skill Graph ontology, proctored assessments, WebRTC interviews, and AI copilots.",
  },
  {
    step: "03 · Today",
    title: "Built for Modern Tech Teams",
    desc: "HireSphere delivers fast, multi-tenant, enterprise-grade hiring — complete with branded career pages, outreach automation, and offer intelligence.",
  },
];

const HIGHLIGHTS = [
  { label: "Skill Graph Nodes", value: "51+" },
  { label: "Hiring Pipeline Modules", value: "35+" },
  { label: "Zero-PII AI Workflows", value: "100%" },
  { label: "Installable Web App", value: "PWA" },
];

export const AboutUsPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-6xl space-y-16 pb-20 pt-4">
      {/* Hero */}
      <section className="mx-auto max-w-3xl space-y-5 pt-6 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-bold text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" />
          About HireSphere · Mission &amp; Craft
        </span>

        <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-5xl leading-tight">
          Re-engineering Tech Hiring from{" "}
          <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 bg-clip-text text-transparent">
            First Principles
          </span>
        </h1>

        <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
          HireSphere is built by engineers who believe hiring should be fast,
          transparent, and skill-driven — powered by explainable intelligence
          instead of black-box resume filters.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/jobs"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-6 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
          >
            Explore Open Roles <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/companies"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
          >
            Browse Verified Companies
          </Link>
        </div>
      </section>

      {/* Platform Highlights Strip */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {HIGHLIGHTS.map((h) => (
          <div
            key={h.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-2xs"
          >
            <p className="text-2xl font-black text-indigo-600">{h.value}</p>
            <p className="mt-1 text-xs font-semibold text-slate-600">
              {h.label}
            </p>
          </div>
        ))}
      </section>

      {/* Our Story */}
      <section className="space-y-8">
        <div className="mx-auto max-w-xl text-center space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Our Journey
          </p>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Why We Built HireSphere
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {JOURNEY.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-3"
            >
              <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
                {item.step}
              </span>
              <h3 className="text-base font-bold text-slate-900">
                {item.title}
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Values */}
      <section className="space-y-8">
        <div className="mx-auto max-w-xl text-center space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Principles
          </p>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            What Guides Every Feature We Ship
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {VALUES.map((v) => {
            const Icon = v.icon;
            return (
              <div
                key={v.title}
                className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${v.tone}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-slate-900">
                    {v.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {v.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Engineering Craft Banner */}
      <section className="rounded-3xl bg-slate-950 p-8 text-white sm:p-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2 max-w-xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-300">
            <Layers className="h-4 w-4" />
            Built for Scale &amp; Transparency
          </span>
          <h2 className="text-xl font-extrabold sm:text-2xl">
            Ready to experience transparent tech hiring?
          </h2>
          <p className="text-xs leading-relaxed text-slate-300">
            Explore verified engineering roles, inspect our open Skill Graph
            ontology, or launch your employer workspace in minutes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            to="/jobs"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-white px-5 text-xs font-bold text-slate-900 transition hover:bg-slate-100"
          >
            Find Jobs <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/why-hiresphere"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-5 text-xs font-bold text-slate-200 transition hover:bg-slate-800"
          >
            Why HireSphere
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AboutUsPage;
