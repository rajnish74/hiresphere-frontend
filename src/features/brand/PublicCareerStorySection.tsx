import React from "react";
import { CheckCircle2, Code2, Sparkles } from "lucide-react";

interface PublicCareerStorySectionProps {
  cultureSummary?: string | null;
  perks: string[];
  techStack: string[];
  hiringSteps: string[];
  accentColor: string;
}

export const PublicCareerStorySection: React.FC<
  PublicCareerStorySectionProps
> = ({ cultureSummary, perks, techStack, hiringSteps, accentColor }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        {cultureSummary && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-2xs space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4" style={{ color: accentColor }} />
              Culture &amp; Engineering Mission
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed whitespace-pre-line">
              {cultureSummary}
            </p>
          </section>
        )}

        {perks.length > 0 && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-2xs space-y-4">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Perks &amp; Benefits
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {perks.map((perk) => (
                <div
                  key={perk}
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70"
                >
                  <CheckCircle2
                    className="w-4 h-4 mt-0.5 shrink-0"
                    style={{ color: accentColor }}
                  />
                  <span className="text-sm font-semibold text-slate-800">
                    {perk}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {techStack.length > 0 && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-2xs space-y-4">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Code2 className="w-4 h-4" style={{ color: accentColor }} />
              Engineering Tech Stack
            </h2>
            <div className="flex flex-wrap gap-2">
              {techStack.map((tech) => (
                <span
                  key={tech}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold tracking-wide"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>

      <aside className="space-y-6">
        {hiringSteps.length > 0 && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-5">
            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                How We Hire
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Transparent, structured interview stages from application to
                offer.
              </p>
            </div>

            <ol className="relative space-y-5 before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
              {hiringSteps.map((step, idx) => (
                <li key={`${step}-${idx}`} className="relative flex gap-3.5">
                  <span
                    className="relative z-10 w-7 h-7 rounded-full text-white text-xs font-extrabold flex items-center justify-center shrink-0 shadow-xs"
                    style={{ backgroundColor: accentColor }}
                  >
                    {idx + 1}
                  </span>
                  <div className="pt-0.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Stage {idx + 1}
                    </p>
                    <p className="text-sm font-bold text-slate-800 mt-0.5">
                      {step}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
      </aside>
    </div>
  );
};
