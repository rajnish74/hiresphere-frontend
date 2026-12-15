import React from "react";

import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  Globe,
  MapPin,
  Star,
  ThumbsUp,
  Users,
} from "lucide-react";

interface PublicCareerHeroProps {
  companyName: string;
  verified: boolean;
  industry?: string | null;
  tagline?: string | null;
  location?: string | null;
  website?: string | null;
  accentColor: string;
  openJobCount: number;
  hiringRoundCount: number;
  reviewCount: number;
  averageRating: number;
  recommendPercent: number;
}

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export const PublicCareerHero: React.FC<PublicCareerHeroProps> = ({
  companyName,
  verified,
  industry,
  tagline,
  location,
  website,
  accentColor,
  openJobCount,
  hiringRoundCount,
  reviewCount,
  averageRating,
  recommendPercent,
}) => {
  const websiteHref = website
    ? website.startsWith("http")
      ? website
      : `https://${website}`
    : null;

  const kpis = [
    {
      label: "Open Roles",
      value: String(openJobCount),
      icon: <Briefcase className="w-5 h-5" />,
      iconStyle: { backgroundColor: accentColor, color: "#fff" },
      iconClass: "",
    },
    {
      label: "Overall Rating",
      value: reviewCount > 0 ? `${averageRating.toFixed(1)} / 5` : "New",
      icon: <Star className="w-5 h-5 fill-amber-400" />,
      iconStyle: undefined,
      iconClass: "bg-amber-50 text-amber-600 border border-amber-200/70",
    },
    {
      label: "Recommend",
      value: reviewCount > 0 ? `${Math.round(recommendPercent)}%` : "—",
      icon: <ThumbsUp className="w-5 h-5" />,
      iconStyle: undefined,
      iconClass: "bg-emerald-50 text-emerald-600 border border-emerald-200/70",
    },
    {
      label: "Hiring Rounds",
      value: hiringRoundCount > 0 ? String(hiringRoundCount) : "—",
      icon: <Users className="w-5 h-5" />,
      iconStyle: undefined,
      iconClass: "bg-slate-100 text-slate-700 border border-slate-200",
    },
  ];

  return (
    <>
      <section
        className="relative overflow-hidden text-white pt-14 pb-24"
        style={{
          background: `radial-gradient(circle at 85% 20%, rgba(255,255,255,0.22), transparent 45%), linear-gradient(135deg, ${accentColor} 0%, #0f172a 100%)`,
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-5 max-w-3xl">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-2xl sm:text-3xl font-black tracking-tight shadow-lg shrink-0">
                {getInitials(companyName)}
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {verified && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-400/20 text-emerald-100 border border-emerald-300/30">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified Employer
                    </span>
                  )}
                  {industry && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/15 text-white/90 border border-white/15">
                      {industry}
                    </span>
                  )}
                </div>
                <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
                  {companyName}
                </h1>
              </div>
            </div>

            {tagline && (
              <p className="text-base sm:text-lg text-white/90 font-medium leading-relaxed">
                {tagline}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-white/80 font-medium">
              {location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-white/70" />
                  {location}
                </span>
              )}
              {websiteHref && (
                <a
                  href={websiteHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-white underline underline-offset-4 decoration-white/40"
                >
                  <Globe className="w-4 h-4 text-white/70" />
                  {website?.replace(/^https?:\/\//, "")}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="#open-roles"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-slate-900 font-bold text-sm shadow-lg hover:bg-slate-50 transition-colors"
            >
              View Open Roles ({openJobCount})
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#reviews"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-sm backdrop-blur-xs transition-colors"
            >
              <Star className="w-4 h-4 fill-amber-300 text-amber-300" />
              Reviews ({reviewCount})
            </a>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-10 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-sm flex items-center gap-3.5"
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${kpi.iconClass}`}
                style={kpi.iconStyle}
              >
                {kpi.icon}
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {kpi.label}
                </p>
                <p className="text-xl font-black text-slate-900">{kpi.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};
