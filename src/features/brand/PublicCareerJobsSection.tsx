import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, MapPin } from "lucide-react";

interface CareerOpenJob {
  id: number;
  title: string;
  location?: string | null;
  workMode?: string | null;
  jobType?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
}

interface PublicCareerJobsSectionProps {
  companyName: string;
  openJobs: CareerOpenJob[];
}

const formatSalary = (min?: number | null, max?: number | null) => {
  if (!min && !max) return "Competitive CTC";
  const fmt = (v: number) =>
    v >= 100000
      ? `₹${(v / 100000).toFixed(v % 100000 === 0 ? 0 : 1)}L`
      : `₹${v.toLocaleString()}`;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  return min ? `From ${fmt(min)}` : `Up to ${fmt(max!)}`;
};

export const PublicCareerJobsSection: React.FC<
  PublicCareerJobsSectionProps
> = ({ companyName, openJobs }) => {
  return (
    <section id="open-roles" className="scroll-mt-24 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Open Positions at {companyName}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Apply directly to the hiring team with your verified HireSphere
            profile.
          </p>
        </div>
        <span className="text-xs font-bold text-slate-500">
          {openJobs.length} {openJobs.length === 1 ? "role" : "roles"} open
        </span>
      </div>

      {openJobs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <Briefcase className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-800">
            No active openings right now
          </p>
          <p className="text-xs text-slate-500">
            Check back soon or browse other verified companies on HireSphere.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {openJobs.map((job) => (
            <Link
              key={job.id}
              to={`/jobs/${job.id}`}
              className="group bg-white rounded-2xl border border-slate-200 hover:border-slate-300 hover:shadow-md p-5 transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {job.title}
                  </h3>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {job.location && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {job.location}
                    </span>
                  )}
                  {job.workMode && (
                    <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-semibold">
                      {job.workMode.replace("_", " ")}
                    </span>
                  )}
                  {job.jobType && (
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 font-medium">
                      {job.jobType.replace("_", " ")}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                <span className="font-extrabold text-slate-900">
                  {formatSalary(job.salaryMin, job.salaryMax)}
                </span>
                <span className="font-semibold text-indigo-600">
                  View &amp; Apply
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
};
