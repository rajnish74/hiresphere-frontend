import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck } from "lucide-react";
import { initials, plural } from "@/lib/format";
import { useTopCompanies } from "../hooks/useLandingData";

export const TopCompaniesSection: React.FC = () => {
  const { data: companies, isLoading, isError } = useTopCompanies(6);

  // No companies yet (or API down): hide the section instead of faking partners.
  if (!isLoading && (isError || !companies?.length)) return null;

  return (
    <section id="companies" className="py-20 bg-slate-50/70 border-b border-slate-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-10">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 border border-primary-100 text-primary-700 text-xs font-bold">
            <BadgeCheck className="w-3.5 h-3.5" />
            <span>Direct Hiring Partners</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            Companies hiring directly on HireSphere
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
            Every company is reviewed and approved before it can post a job.
          </p>
        </div>

        {/* Centered flex-wrap: looks right with 1 company or 6 */}
        <ul className="flex flex-wrap justify-center gap-4 sm:gap-5">
          {isLoading
            ? Array.from({ length: 3 }, (_, i) => (
                <li key={i} className="h-[175px] w-full sm:w-56 animate-pulse rounded-2xl bg-white border border-slate-200" />
              ))
            : companies?.map((c) => (
                <li key={c.id} className="w-full sm:w-56">
                  <Link
                    to={`/jobs?companyId=${c.id}`}
                    className="group flex h-full min-h-[175px] flex-col items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-primary-300 hover:shadow-lg"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr from-primary-600 via-primary-700 to-violet-700 text-xs font-extrabold text-white shadow-xs">
                      {initials(c.name)}
                    </div>
                    <div className="my-2 w-full space-y-0.5">
                      <span className="block truncate text-sm font-bold text-slate-800 transition-colors group-hover:text-primary-600">
                        {c.name}
                      </span>
                      <span className="block text-[11px] font-medium text-slate-400">Verified employer</span>
                    </div>
                    <div className="flex w-full items-center justify-center gap-1 border-t border-slate-100 pt-2 text-[11px] font-bold text-emerald-600 transition-colors group-hover:text-primary-600">
                      <span>{plural(c.openJobs, "open role")}</span>
                      <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                </li>
              ))}
        </ul>
      </div>
    </section>
  );
};
