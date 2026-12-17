import React from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export const LandingCtaBanner: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const primaryCta =
    user?.role === "CANDIDATE"
      ? { label: "Go to My Dashboard", to: "/dashboard" }
      : user?.role === "RECRUITER" || user?.role === "ADMIN"
        ? { label: "Open Recruiter Dashboard", to: "/recruiter/dashboard" }
        : { label: "Create Free Candidate Account", to: "/register" };

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-gradient-to-br from-primary-900 via-primary-950 to-slate-950 p-10 sm:p-14 lg:p-16 text-white overflow-hidden shadow-2xl text-center space-y-8">
          {/* Subtle Ambient Glow */}
          <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.25),transparent_70%)]" />
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/15 px-4 py-1.5 rounded-full text-xs font-semibold text-primary-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Start your next career chapter today</span>
          </div>

          {/* Heading */}
          <div className="space-y-3 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              Ready to find your <br />
              dream software engineering role?
            </h2>
            <p className="text-sm sm:text-base text-primary-200/80 leading-relaxed font-normal">
              Build your profile with AI resume skill extraction, see
              AI-explained job fit scores, and track every application in real
              time.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              onClick={() => navigate(primaryCta.to)}
              className="w-full sm:w-auto h-12 px-8 text-sm font-extrabold bg-white !text-slate-900 hover:bg-slate-100 rounded-xl shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              <span>{primaryCta.label}</span>
              <ArrowRight className="w-4 h-4 text-primary-600" />
            </button>

            <button
              onClick={() => navigate("/jobs")}
              className="w-full sm:w-auto h-12 px-8 text-sm font-bold border border-white/20 text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer"
            >
              Browse All Openings
            </button>
          </div>

          {/* Trust Guarantees */}
          <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-center gap-6 text-xs text-primary-200/80">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> 100%
              Free for Job Seekers
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Verified
              Tech Startups Only
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />{" "}
              Privacy-First AI (PII Redacted)
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
