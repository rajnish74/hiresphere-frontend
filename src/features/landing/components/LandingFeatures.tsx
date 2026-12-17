import React from "react";
import { Sparkles, ShieldCheck, Zap, Check } from "lucide-react";

export const LandingFeatures: React.FC = () => {
  return (
    <section id="features" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h2 className="text-xs font-bold text-primary-600 uppercase tracking-widest">
            Why HireSphere
          </h2>
          <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Built for modern engineering careers
          </p>
          <p className="text-sm text-slate-500">
            A transparent, AI-assisted hiring platform designed to eliminate
            recruiter ghosting and guesswork.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1: AI Job Fit & Resume Skills */}
          <div className="p-8 rounded-3xl bg-slate-50/70 border border-slate-100 hover:border-primary-200 hover:shadow-xl transition-all space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-primary-100 text-primary-700 flex items-center justify-center shadow-2xs">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                AI Job Fit & Resume Skills
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Extract skills from your PDF resume with automatic PII redaction
                and get AI-explained strengths, gaps, and tips on every job.
              </p>
            </div>

            {/* Micro-UI Visual */}
            <div className="p-3.5 bg-white rounded-xl border border-slate-200/80 shadow-2xs space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-700">AI Fit Score (example)</span>
                <span className="text-primary-600">94%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="w-[94%] h-full bg-primary-600 rounded-full" />
              </div>
            </div>
          </div>

          {/* Card 2: 1-Click Apply with Verified Badge */}
          <div className="p-8 rounded-3xl bg-slate-50/70 border border-slate-100 hover:border-emerald-200 hover:shadow-xl transition-all space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-2xs">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                1-Click Verified Apply
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Never re-type your resume. Apply in under 2 minutes with
                pre-filled profiles delivered straight to company recruiters.
              </p>
            </div>

            {/* Micro-UI Visual */}
            <div className="p-3.5 bg-white rounded-xl border border-slate-200/80 shadow-2xs flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 font-bold text-slate-800">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Pre-Screened Profile</span>
              </div>
              <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Verified
              </span>
            </div>
          </div>

          {/* Card 3: Real-Time Pipeline Tracking with Dots */}
          <div className="p-8 rounded-3xl bg-slate-50/70 border border-slate-100 hover:border-purple-200 hover:shadow-xl transition-all space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center shadow-2xs">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Real-Time Status Tracking
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Zero ghosting. Track every step from Screening to Shortlisted,
                Technical Assessment, and Offer on your dashboard.
              </p>
            </div>

            {/* Micro-UI Visual */}
            <div className="p-3.5 bg-white rounded-xl border border-slate-200/80 shadow-2xs flex items-center justify-between text-[11px] font-bold text-slate-500">
              <span className="text-primary-600">Applied ✓</span>
              <span>→</span>
              <span className="text-primary-600">Review ✓</span>
              <span>→</span>
              <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                Interview
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
