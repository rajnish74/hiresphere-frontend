import React from "react";
import { CheckCircle2, MapPin, Eye } from "lucide-react";
import type { AccentColor } from "@/services/brandService";
import { CAREER_THEMES } from "./careerThemes";

interface CareerPagePreviewCardProps {
  companyName: string;
  industry: string | null;
  location: string | null;
  verified: boolean;
  slug: string;
  tagline: string;
  accentColor: AccentColor;
  cultureSummary: string;
  perks: string[];
  techStack: string[];
  hiringSteps: string[];
  published: boolean;
}

export const CareerPagePreviewCard: React.FC<CareerPagePreviewCardProps> = ({
  companyName,
  industry,
  location,
  verified,
  slug,
  tagline,
  accentColor,
  cultureSummary,
  perks,
  techStack,
  hiringSteps,
  published,
}) => {
  const theme = CAREER_THEMES[accentColor] ?? CAREER_THEMES.indigo;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
          <Eye className="h-3.5 w-3.5 text-indigo-600" /> Live Preview
        </span>
        <span className="truncate font-mono text-[11px]">
          /careers/{slug || "your-company"}
        </span>
      </div>

      <div className={`bg-gradient-to-r ${theme.heroBg} p-6 text-white`}>
        <div className="flex flex-wrap items-center gap-2 text-xs text-white/80">
          {industry && <span>{industry}</span>}
          {location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {location}
            </span>
          )}
          <span
            className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              published
                ? "bg-emerald-400/20 text-emerald-100"
                : "bg-white/15 text-white/80"
            }`}
          >
            {published ? "LIVE" : "DRAFT"}
          </span>
        </div>

        <h2 className="mt-2 flex items-center gap-2 text-xl font-bold">
          {companyName}
          {verified && <CheckCircle2 className="h-4 w-4 text-emerald-300" />}
        </h2>
        <p className="mt-1.5 text-sm text-white/90">
          {tagline || "Your punchy employer tagline appears here..."}
        </p>
      </div>

      <div className="space-y-4 p-5">
        {cultureSummary && (
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Culture & Mission
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              {cultureSummary}
            </p>
          </div>
        )}

        {perks.length > 0 && (
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Perks & Benefits
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {perks.map((p) => (
                <span
                  key={p}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${theme.badge}`}
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
        )}

        {techStack.length > 0 && (
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Tech Stack
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {techStack.map((t) => (
                <span
                  key={t}
                  className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        )}

        {hiringSteps.length > 0 && (
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Hiring Process
            </div>
            <ol className="mt-2 space-y-1.5">
              {hiringSteps.map((step, i) => (
                <li
                  key={`${step}-${i}`}
                  className="flex items-center gap-2 text-xs text-slate-700"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${theme.stepCircle}`}
                  >
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
};
