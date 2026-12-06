import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { JobCard } from "@/components/job/JobCard";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/common/states";
import { getErrorMessage } from "@/lib/errors";
import { plural } from "@/lib/format";
import { useFeaturedJobs, type FeaturedTab } from "../hooks/useLandingData";

const TABS: FeaturedTab[] = ["All", "Remote", "Full time"];

export const FeaturedJobsSection: React.FC = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<FeaturedTab>("All");
  const { data, isLoading, isError, error, refetch } = useFeaturedJobs(tab);

  return (
    <section className="py-20 bg-slate-50/60 border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-600 uppercase tracking-widest bg-primary-50 px-3 py-1 rounded-full border border-primary-100">
              <Sparkles className="w-3.5 h-3.5" /> Latest openings
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Freshly posted tech roles
            </h2>
            <p className="text-sm text-slate-500 max-w-xl">
              Published by approved companies, with the salary shown whenever the employer shares it.
            </p>
          </div>

          <div role="tablist" className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-2xs">
            {TABS.map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                type="button"
                onClick={() => setTab(t)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  tab === t ? "bg-primary-600 text-white shadow-xs" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {t === "All" ? "All Roles" : t}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <ListSkeleton count={2} />
        ) : isError ? (
          <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
        ) : !data?.jobs.length ? (
          <EmptyState title="No openings in this category yet" description="Check back soon, or browse every role." />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {data.jobs.map((job) => (
              <JobCard key={job.id} job={job} showSave={false} />
            ))}
          </div>
        )}

        <div className="text-center pt-4">
          <Button
            variant="outline"
            size="md"
            onClick={() => navigate("/jobs")}
            className="h-11 px-7 text-xs font-bold rounded-xl bg-white hover:text-primary-600 border-slate-200 shadow-2xs cursor-pointer"
          >
            {data ? `Explore all ${plural(data.total, "job")}` : "Explore all jobs"}
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>
        </div>
      </div>
    </section>
  );
};
