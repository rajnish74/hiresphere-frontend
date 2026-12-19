import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { IndianRupee, Loader2, MapPin, RotateCcw, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { salaryInsightsService } from "@/services/salaryInsightsService";
import { SalaryPercentileBar } from "./components/SalaryPercentileBar";
import { SalaryBreakdownCards } from "./components/SalaryBreakdownCards";

const WORK_MODES = [
  { value: "", label: "All Modes" },
  { value: "REMOTE", label: "Remote" },
  { value: "HYBRID", label: "Hybrid" },
  { value: "ONSITE", label: "Onsite" },
];

const EXP_BANDS = [
  { key: "ALL", label: "All Experience", minExp: undefined, maxExp: undefined },
  { key: "ENTRY", label: "0–1 yrs", minExp: 0, maxExp: 1 },
  { key: "MID", label: "2–4 yrs", minExp: 2, maxExp: 4 },
  { key: "SENIOR", label: "5+ yrs", minExp: 5, maxExp: undefined },
] as const;

export const SalaryInsightsPage: React.FC = () => {
  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");
  const [workMode, setWorkMode] = useState("");
  const [expKey, setExpKey] =
    useState<(typeof EXP_BANDS)[number]["key"]>("ALL");

  const activeExp = EXP_BANDS.find((b) => b.key === expKey) ?? EXP_BANDS[0];
  const hasFilters = Boolean(
    q.trim() || location.trim() || workMode || expKey !== "ALL",
  );

  const { data, isLoading } = useQuery({
    queryKey: ["salary-insights", q, location, workMode, expKey],
    queryFn: () =>
      salaryInsightsService.getInsights({
        q: q.trim() || undefined,
        location: location.trim() || undefined,
        workMode: workMode || undefined,
        minExp: activeExp.minExp,
        maxExp: activeExp.maxExp,
      }),
  });

  const resetFilters = () => {
    setQ("");
    setLocation("");
    setWorkMode("");
    setExpKey("ALL");
  };

  const basisSummary = [
    q.trim() ? `Role: "${q.trim()}"` : "All Roles",
    location.trim() ? `City: "${location.trim()}"` : "All Cities",
    workMode
      ? workMode.charAt(0) + workMode.slice(1).toLowerCase()
      : "All Work Modes",
    activeExp.label,
  ].join(" · ");

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900">
          <IndianRupee className="h-6 w-6 text-primary-600" />
          Salary Insights
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Live P25, median, and P75 pay benchmarks computed from published
          HireSphere jobs.
        </p>
      </div>

      <Card className="space-y-4 p-4 shadow-xs sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Role keyword (e.g. Backend, DevOps)"
              className="h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm text-slate-900 focus:border-primary-500 focus:outline-none sm:text-xs"
            />
          </div>

          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City (e.g. Bengaluru, Pune)"
              className="h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm text-slate-900 focus:border-primary-500 focus:outline-none sm:text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div className="flex max-w-full overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-0.5">
              {WORK_MODES.map((m) => (
                <button
                  key={m.value || "ALL"}
                  type="button"
                  onClick={() => setWorkMode(m.value)}
                  className={`shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    workMode === m.value
                      ? "bg-primary-600 text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex max-w-full overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-0.5">
              {EXP_BANDS.map((b) => (
                <button
                  key={b.key}
                  type="button"
                  onClick={() => setExpKey(b.key)}
                  className={`shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    expKey === b.key
                      ? "bg-slate-900 text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap text-xs font-semibold text-slate-500 hover:text-primary-600"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          )}
        </div>

        <p className="text-[11px] font-medium text-slate-400">
          Showing salary benchmarks for:{" "}
          <span className="text-slate-600">{basisSummary}</span>
        </p>
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-primary-600" />
        </div>
      ) : !data || data.summary.sampleSize === 0 ? (
        <Card className="p-10 text-center text-xs text-slate-500">
          No published jobs with salary data matched your filters. Try resetting
          one filter.
        </Card>
      ) : (
        <>
          <SalaryPercentileBar summary={data.summary} />
          <SalaryBreakdownCards
            byLocation={data.byLocation}
            byWorkMode={data.byWorkMode}
            byExperience={data.byExperience}
            topPayingSkills={data.topPayingSkills}
          />
        </>
      )}
    </div>
  );
};
