import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  Sparkles,
  Briefcase,
  Zap,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export const LandingHero: React.FC = () => {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");

  const popularSearches = [
    "Java",
    "React",
    "Spring Boot",
    "Data Analyst",
    "Remote",
    "Internship",
  ];

  // Standardized parameters: ?q=...&location=...
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("q", keyword.trim());
    if (location.trim()) params.set("location", location.trim());
    navigate(`/jobs?${params.toString()}`);
  };

  const handlePopularClick = (term: string) => {
    const params = new URLSearchParams();
    if (term.toLowerCase() === "remote") {
      params.set("workMode", "REMOTE");
    } else if (term.toLowerCase() === "internship") {
      params.set("jobType", "INTERNSHIP");
    } else {
      params.set("q", term);
    }
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <section className="relative pt-12 pb-24 overflow-hidden bg-gradient-to-b from-white via-primary-50/20 to-white">
      {/* Background Ambient Blur */}
      <div className="pointer-events-none absolute top-0 left-1/2 h-[360px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.16),transparent_70%)]" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Heading + Interactive Search Bar */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-primary-50/90 border border-primary-200/70 px-4 py-1.5 rounded-full text-primary-700 text-xs font-bold shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-primary-600 animate-pulse" />
              <span>AI-powered hiring · Verified companies only</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.12]">
              Find your next <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 via-primary-500 to-purple-600">
                career opportunity.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              Connect directly with verified tech startups, explore openings
              with transparent salaries, and get AI-explained job fit for every
              role.
            </p>

            {/* 48px Focus-Within Glowing Search Bar */}
            <form
              onSubmit={handleSearch}
              className="p-2 sm:p-2.5 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200 shadow-xl shadow-primary-950/5 focus-within:border-primary-400 focus-within:ring-4 focus-within:ring-primary-500/10 transition-all flex flex-col sm:flex-row items-center gap-2 max-w-2xl mx-auto lg:mx-0"
            >
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Job title, skills (e.g. Java, React), or company"
                  className="w-full h-12 pl-11 pr-3 bg-slate-50/70 hover:bg-slate-50 focus:bg-white border-0 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none transition-colors"
                />
              </div>

              <div className="relative flex-1 w-full">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City (e.g. Bengaluru, Patna) or Remote"
                  className="w-full h-12 pl-11 pr-3 bg-slate-50/70 hover:bg-slate-50 focus:bg-white border-0 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none transition-colors"
                />
              </div>

              <Button
                type="submit"
                size="md"
                className="w-full sm:w-auto h-12 px-7 text-xs font-bold rounded-xl shrink-0 cursor-pointer bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-500 hover:to-primary-600 shadow-md shadow-primary-600/25 hover:shadow-primary-600/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
              >
                <span>Search Jobs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </form>

            {/* Popular Searches with Hover-Glow Pills */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-2 text-xs">
              <span className="font-semibold text-slate-400">
                Popular searches:
              </span>
              {popularSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => handlePopularClick(term)}
                  className="px-3 py-1 rounded-lg bg-slate-100/80 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 border border-slate-200/50 text-slate-600 font-semibold transition-all active:scale-95 cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: 3D Ambient Mockup Card */}
          <div className="lg:col-span-5 relative flex items-center justify-center py-4 sm:py-16">
            {/* Ambient Backlight Glow behind the dark widget */}
            <div className="absolute inset-0 bg-gradient-to-tr from-primary-600/20 via-purple-600/15 to-transparent rounded-3xl blur-2xl transform scale-105 pointer-events-none" />

            <div className="w-full max-w-md bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 text-white shadow-2xl relative space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2 text-xs font-bold text-primary-300">
                  <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                  <span>AI Job Fit preview</span>
                </div>
                <span className="text-[11px] font-extrabold text-emerald-400 bg-emerald-950/80 border border-emerald-500/40 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Sample
                </span>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary-600 text-white font-extrabold text-base flex items-center justify-center shrink-0 shadow-md">
                  MT
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                    Java Backend Developer
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </h3>
                  <p className="text-xs text-primary-200">
                    Mailtest Technologies • Bengaluru (Hybrid)
                  </p>
                  <p className="text-sm font-extrabold text-emerald-300 mt-1">
                    ₹8L - ₹14L / year
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-primary-300 uppercase tracking-wider block">
                  Matched Tech Stack (4/4)
                </span>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  {[
                    "Java 21 ✓",
                    "Spring Boot ✓",
                    "PostgreSQL ✓",
                    "Docker ✓",
                  ].map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-1 rounded-lg bg-white/10 text-primary-100 font-semibold text-[11px] border border-white/5"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-emerald-300 font-semibold">
                  <Zap className="w-4 h-4 text-emerald-400" />
                  <span>Direct Interview Request Sent</span>
                </div>
                <span className="text-[10px] text-primary-200 font-medium">
                  Just now
                </span>
              </div>
            </div>

            {/* Floating Glassmorphic Badge 1: Top Left */}
            <div className="absolute top-0 left-0 sm:left-2 hidden sm:flex bg-white/95 backdrop-blur-md border border-slate-200/80 p-3.5 rounded-2xl shadow-xl shadow-slate-900/10 flex items-center gap-3 transition-transform duration-300">
              <div className="w-9 h-9 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shadow-2xs">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Salary shown upfront
                </p>
                <p className="text-[10px] text-slate-400">
                  When the employer shares it
                </p>
              </div>
            </div>

            {/* Floating Glassmorphic Badge 2: Bottom Right */}
            <div className="absolute bottom-0 right-0 sm:right-2 hidden sm:flex bg-white/95 backdrop-blur-md border border-slate-200/80 p-3.5 rounded-2xl shadow-xl shadow-slate-900/10 flex items-center gap-3 transition-transform duration-300">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-2xs">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Apply in minutes
                </p>
                <p className="text-[10px] text-slate-400">
                  Reuse your saved profile & resume
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
