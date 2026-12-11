import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { IndianRupee, Loader2, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { salaryInsightsService } from "@/services/salaryInsightsService";
import { SalaryPercentileBar } from "./components/SalaryPercentileBar";
import { SalaryBreakdownCards } from "./components/SalaryBreakdownCards";

const WORK_MODES = ["", "REMOTE", "HYBRID", "ONSITE"];

export const SalaryInsightsPage: React.FC = () => {
  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");
  const [workMode, setWorkMode] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["salary-insights", q, location, workMode],
    queryFn: () =>
      salaryInsightsService.getInsights({
        q: q.trim() || undefined,
        location: location.trim() || undefined,
        workMode: workMode || undefined,
      }),
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900">
          <IndianRupee className="h-6 w-6 text-primary-600" />
          Salary Insights
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Explore live P25, median, and P75 compensation benchmarks across
          roles, cities, and skills on HireSphere.
        </p>
      </div>

      <Card className="p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Role keyword (e.g. Backend, DevOps)"
              className="h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-xs text-slate-900 focus:border-primary-500 focus:outline-none"
            />
          </div>

          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City (e.g. Bengaluru, Pune)"
            className="h-10 w-full rounded-xl border border-slate-200 px-3 text-xs text-slate-900 focus:border-primary-500 focus:outline-none"
          />

          <select
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-primary-500 focus:outline-none"
          >
            {WORK_MODES.map((m) => (
              <option key={m || "ALL"} value={m}>
                {m ? m.charAt(0) + m.slice(1).toLowerCase() : "All Work Modes"}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-primary-600" />
        </div>
      ) : !data || data.summary.sampleSize === 0 ? (
        <Card className="p-10 text-center text-xs text-slate-500">
          No published jobs with salary data matched your filters. Try clearing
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
