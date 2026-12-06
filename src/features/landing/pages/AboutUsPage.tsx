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
  Mail,
  ArrowRight,
  Cpu,
} from "lucide-react";

export const AboutUsPage: React.FC = () => {
  const navigate = useNavigate();

  const values = [
    {
      icon: <ShieldCheck className="w-6 h-6 text-primary-600" />,
      title: "Radical Transparency",
      desc: "No hidden salary ranges. No vague 'competitive compensation' fine print. Every opening on HireSphere discloses real, audited CTC bands.",
    },
    {
      icon: <Heart className="w-6 h-6 text-rose-500" />,
      title: "Candidate Dignity",
      desc: "Every applicant deserves clarity and closure. We enforce strict hiring turnaround standards so candidates are never left in ghosted limbo.",
    },
    {
      icon: <Target className="w-6 h-6 text-emerald-600" />,
      title: "Direct Engineering Pipelines",
      desc: "Zero commission-driven recruitment agencies. Candidates submit directly to hiring teams, ensuring communication is fast, technical, and authentic.",
    },
    {
      icon: <Cpu className="w-6 h-6 text-violet-600" />,
      title: "Explainable Skill Match",
      desc: "We don’t use black-box keyword filters. Match scores are a simple, visible overlap between your skills and the job’s required skills.",
    },
  ];

  const milestones = [
    {
      year: "The Problem",
      title: "Tired of the Black Hole",
      desc: "Our founding team experienced the frustration of submitting hundreds of applications on legacy job portals only to face automated rejections or complete silence.",
    },
    {
      year: "The Vision",
      title: "Direct ATS Connectivity",
      desc: "We set out to build an engineering-first portal connecting candidates directly to hiring managers with transparent salaries and live tracking timelines.",
    },
    {
      year: "Today",
      title: "India's Modern Talent Hub",
      desc: "HireSphere powers verified hiring pipelines for innovative technology companies, providing engineers with transparent career progression and zero middlemen.",
    },
  ];

  return (
    <div className="space-y-16 max-w-7xl mx-auto pb-20 pt-4">
      {/* 1. Hero Section */}
      <section className="text-center space-y-6 pt-6 sm:pt-10 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-50 border border-primary-100 text-primary-700 text-xs font-bold shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-primary-600" />
          <span>About HireSphere • Our Mission & Story</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.15]">
          Re-engineering Tech Hiring from{" "}
          <span className="bg-gradient-to-r from-primary-600 to-violet-600 bg-clip-text text-transparent">
            First Principles
          </span>
        </h1>

        <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
          HireSphere was built by engineers who believe that hiring should be
          fast, transparent, and merit-driven — not a frustrating guessing game
          buried under recruiter spam.
        </p>

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => navigate("/jobs")}
            className="h-11 px-6 text-xs font-bold bg-primary-600 hover:bg-primary-700 text-white rounded-xl shadow-md shadow-primary-600/20 transition-all cursor-pointer flex items-center gap-2"
          >
            <span>Explore Openings</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => navigate("/companies")}
            className="h-11 px-5 text-xs font-semibold bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-xl transition-all cursor-pointer"
          >
            Meet Verified Employers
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
            Why We Started HireSphere
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {milestones.map((item, idx) => (
            <Card
              key={idx}
              className="p-6 sm:p-8 space-y-3 bg-white border-slate-200 shadow-xs relative overflow-hidden"
            >
              <div className="text-xs font-extrabold text-primary-600 uppercase tracking-wider bg-primary-50 px-3 py-1 rounded-full w-fit">
                {item.year}
              </div>
              <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                {item.desc}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* 3. Core Values */}
      <section className="space-y-8">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h2 className="text-xs font-bold text-primary-600 uppercase tracking-widest">
            What We Stand For
          </h2>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Our Core Principles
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

      {/* 4. Engineering & Technology Stack */}
      <section className="p-8 sm:p-10 rounded-3xl bg-slate-900 text-white shadow-xl space-y-6">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 text-primary-400 text-xs font-bold uppercase tracking-wider">
            <Code2 className="w-4 h-4" />
            <span>Built on Modern Architecture</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Engineered for Speed, Reliability & Security
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 font-normal leading-relaxed">
            HireSphere is engineered with an enterprise-grade backend and
            high-performance frontend to deliver sub-second response times and
            rock-solid data integrity.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-800 text-xs">
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1">
            <p className="font-bold text-white">Java 21 & Spring Boot 4</p>
            <p className="text-slate-400 text-[11px]">
              Robust REST microservices
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1">
            <p className="font-bold text-white">PostgreSQL & Flyway</p>
            <p className="text-slate-400 text-[11px]">
              Strict versioned migrations
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1">
            <p className="font-bold text-white">React 19 & Tailwind</p>
            <p className="text-slate-400 text-[11px]">
              Modern reactive interfaces
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1">
            <p className="font-bold text-white">Skill Match Engine</p>
            <p className="text-slate-400 text-[11px]">
              Transparent skills-overlap scoring
            </p>
          </div>
        </div>
      </section>

      {/* 5. Headquarters & Contact Details */}
      <section className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-xs font-bold text-primary-600 uppercase tracking-widest">
            Get in Touch
          </h2>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Platform Headquarters & Support
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Card className="p-6 space-y-3 bg-white border-slate-200 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shadow-2xs">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Headquarters</h3>
            <p className="text-xs text-slate-600 leading-relaxed font-semibold">
              Patna, Bihar & Bengaluru, Karnataka, India
            </p>
            <p className="text-[11px] text-slate-400">
              Serving tech candidates and startup employers across India and
              remote tech ecosystems.
            </p>
          </Card>

          <Card className="p-6 space-y-3 bg-white border-slate-200 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shadow-2xs">
              <Mail className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Contact & Support
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed font-semibold">
              support@hiresphere.io
            </p>
            <p className="text-[11px] text-slate-400">
              Response SLA: within 24 hours for all candidate queries and
              recruiter verification inquiries.
            </p>
          </Card>
        </div>
      </section>

      {/* 6. Bottom Call to Action */}
      <section className="p-8 sm:p-12 rounded-3xl bg-gradient-to-tr from-primary-600 via-primary-700 to-violet-700 text-white text-center space-y-6 shadow-xl">
        <div className="max-w-xl mx-auto space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Experience hiring the way it should be.
          </h2>
          <p className="text-xs sm:text-sm text-primary-100 font-normal">
            Join HireSphere today — whether you're searching for your next
            engineering milestone or looking to hire pre-screened talent.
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
