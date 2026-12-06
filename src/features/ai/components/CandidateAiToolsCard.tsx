import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, FileText, Sparkles, Target } from "lucide-react";
import { AiQuotaBadge } from "@/features/ai/components/AiQuotaBadge";

export const CandidateAiToolsCard: React.FC = () => {
  const navigate = useNavigate();

  const tools = [
    {
      title: "Extract Skills from Resume",
      description:
        "Scan your uploaded PDF (contact info redacted) and add skills in one click.",
      icon: FileText,
      cta: "Open Skills",
      to: "/profile?tab=skills",
    },
    {
      title: "Job Fit & AI Match Explainer",
      description:
        "Check your fit score, missing skills, and tailored AI tips on any job.",
      icon: Target,
      cta: "Explore Jobs",
      to: "/jobs",
    },
  ];

  return (
    <div className="rounded-2xl border border-primary-200/70 bg-gradient-to-r from-primary-50/60 via-white to-slate-50/70 p-4 sm:p-5 space-y-3.5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-100/80 text-primary-600">
            <Sparkles className="h-4 w-4" />
          </span>
          <h2 className="text-sm font-bold text-slate-900">
            AI Career Assistant
          </h2>
        </div>

        <AiQuotaBadge />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {tools.map(({ title, description, icon: Icon, cta, to }) => (
          <button
            key={title}
            type="button"
            onClick={() => navigate(to)}
            className="group flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white/90 p-3.5 text-left transition-all hover:border-primary-300 hover:shadow-xs"
          >
            <div className="flex min-w-0 items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600 transition-colors group-hover:bg-primary-600 group-hover:text-white">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 group-hover:text-primary-700 transition-colors">
                  {title}
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                  {description}
                </p>
              </div>
            </div>

            <span className="hidden shrink-0 items-center gap-1 text-[11px] font-semibold text-primary-600 sm:inline-flex">
              {cta}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
