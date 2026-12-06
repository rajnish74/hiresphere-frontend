import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Briefcase, BadgeCheck, Building2, Search } from "lucide-react";
import { publicService } from "@/services/publicService";
import { EmptyState, ErrorState, PageLoader } from "@/components/common/states";
import { getErrorMessage } from "@/lib/errors";
import { initials, plural } from "@/lib/format";
import { queryKeys } from "@/lib/queryKeys";

const GRADIENTS = [
  "from-primary-600 to-violet-600",
  "from-blue-600 to-cyan-600",
  "from-emerald-600 to-teal-600",
  "from-rose-600 to-orange-600",
];

export const CompaniesPage: React.FC = () => {
  const [term, setTerm] = useState("");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.public.topCompanies(48),
    queryFn: () => publicService.getTopCompanies(48),
    select: (res) => res.data,
  });

  const filtered = useMemo(
    () => (data ?? []).filter((c) => c.name.toLowerCase().includes(term.trim().toLowerCase())),
    [data, term],
  );

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Hiring companies</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Every employer here has been reviewed and approved before posting jobs.
        </p>
      </div>

      <div className="relative max-w-xl">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Search companies by name"
          aria-label="Search companies"
          className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm placeholder:text-slate-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      {isLoading ? (
        <PageLoader label="Loading companies..." />
      ) : isError ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-6 w-6" />}
          title={term ? "No company matches your search" : "No companies are hiring yet"}
          description={term ? "Try a different name." : "Check back soon."}
        />
      ) : (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((c) => (
            <li key={c.id}>
              <Link
                to={`/companies/${c.id}`}
                className="group flex h-full flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lg"
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr ${GRADIENTS[c.id % GRADIENTS.length]} text-sm font-extrabold text-white`}
                  >
                    {initials(c.name)}
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <BadgeCheck className="h-3.5 w-3.5" /> Verified
                  </span>
                </div>
                <h3 className="truncate text-base font-bold text-slate-900 transition-colors group-hover:text-primary-600">
                  {c.name}
                </h3>
                <p className="mt-auto flex w-fit items-center gap-2 rounded-lg bg-primary-50/80 px-2.5 py-1 text-[11px] font-bold text-primary-700">
                  <Briefcase className="h-3.5 w-3.5" />
                  {plural(c.openJobs, "open role")}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
