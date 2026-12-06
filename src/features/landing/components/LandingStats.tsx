import React from "react";
import { Briefcase, Building2, Users } from "lucide-react";
import { usePublicStats } from "../hooks/useLandingData";

const nf = new Intl.NumberFormat("en-IN");

export const LandingStats: React.FC = () => {
  const { data, isLoading, isError } = usePublicStats();

  // If the stats endpoint is down, show nothing rather than made-up numbers.
  if (isError) return null;

  const stats = [
    { value: data?.activeJobs, label: "Active Jobs", desc: "Published by verified employers", icon: Briefcase, color: "from-primary-500/10 to-primary-600/10 text-primary-600" },
    { value: data?.verifiedCompanies, label: "Verified Companies", desc: "Approved before they can hire", icon: Building2, color: "from-violet-500/10 to-violet-600/10 text-violet-600" },
    { value: data?.registeredCandidates, label: "Candidates", desc: "Registered on the platform", icon: Users, color: "from-blue-500/10 to-blue-600/10 text-blue-600" },
  ];

  return (
    <section className="relative -mt-8 sm:-mt-12 z-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="rounded-3xl border border-slate-200/80 bg-white/95 backdrop-blur-md p-6 sm:p-8 shadow-xl shadow-slate-900/5">
        <p className="mb-6 text-center text-[11px] font-semibold uppercase tracking-widest text-slate-400">
          HireSphere at a glance
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 divide-y md:divide-y-0 md:divide-x divide-slate-100 text-center">
          {stats.map(({ icon: Icon, ...s }) => (
            <div key={s.label} className="pt-6 md:pt-0 first:pt-0 px-4 space-y-2">
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${s.color} flex items-center justify-center mx-auto`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                {isLoading || s.value === undefined ? (
                  <div className="mx-auto h-10 w-20 animate-pulse rounded-lg bg-slate-100" />
                ) : (
                  <span className="text-3xl sm:text-4xl font-black text-slate-900 block tracking-tight">
                    {nf.format(s.value)}
                  </span>
                )}
                <p className="text-sm font-bold text-slate-800">{s.label}</p>
                <p className="text-xs text-slate-500 font-medium">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
