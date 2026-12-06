import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  BarChart3,
  Download,
  Users,
  CheckCircle2,
  Clock,
  Calendar,
  Loader2,
  ArrowUpRight,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { recruiterAnalyticsService } from "@/services/recruiterAnalyticsService";
import { ApplicationsTrendChart } from "@/features/recruiter/components/analytics/ApplicationsTrendChart";
import { HiringFunnelCard } from "@/features/recruiter/components/analytics/HiringFunnelCard";

export const RecruiterAnalyticsPage: React.FC = () => {
  const [days, setDays] = useState<14 | 30>(14);

  const { data, isLoading } = useQuery({
    queryKey: ["recruiter", "analytics", days],
    queryFn: () => recruiterAnalyticsService.getOverview(days),
  });

  const handleExportCsv = () => {
    if (!data) return;
    const rows = [
      [
        "Job Title",
        "Status",
        "Openings",
        "Applicants",
        "Shortlisted",
        "Interviewing",
        "Hired",
        "Shortlist Rate (%)",
      ],
      ...data.jobPerformance.map((j) => [
        `"${j.title.replace(/"/g, '""')}"`,
        j.status,
        String(j.openings),
        String(j.applicants),
        String(j.shortlisted),
        String(j.interviewing),
        String(j.hired),
        String(j.shortlistRatePct),
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `HireSphere_Analytics_${days}d.csv`;
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
    document.body.removeChild(a);
    toast.success("Hiring analytics CSV exported");
  };

  if (isLoading || !data) {
    return (
      <div className="flex items-center justify-center py-24 text-xs text-slate-400 gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-primary-600" />
        Computing hiring funnel & velocity analytics...
      </div>
    );
  }

  const s = data.summary;

  return (
    <div className="space-y-6 pb-12">
      {/* Header + Window Toggle + Export */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary-600" />
            Hiring Analytics
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Funnel conversion, hiring velocity, and job performance for{" "}
            <span className="font-semibold text-slate-700">
              {data.companyName}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl bg-white border border-slate-200 p-1">
            {([14, 30] as const).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setDays(w)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  days === w
                    ? "bg-slate-900 text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {w} Days
              </button>
            ))}
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={handleExportCsv}
            className="h-9 rounded-xl px-3.5 text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Shortlist Rate</span>
            <Users className="w-4 h-4 text-primary-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">
            {s.shortlistRatePct}%
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {s.totalApplications} total applicants
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Hire Conversion</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-emerald-700 mt-2">
            {s.hireRatePct}%
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {s.hiredCount} hired · {s.offerCount} offer(s)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Avg Time to Hire</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">
            {s.avgDaysToHire !== null ? `${s.avgDaysToHire}d` : "—"}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            From apply to hire
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Interviews Scheduled</span>
            <Calendar className="w-4 h-4 text-violet-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">
            {s.confirmedInterviews}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {s.pendingInterviews} awaiting candidate pick
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ApplicationsTrendChart
            points={data.dailyTrend}
            windowDays={data.windowDays}
          />
        </div>
        <div className="lg:col-span-5">
          <HiringFunnelCard stages={data.funnel} />
        </div>
      </div>

      {/* Per-Job Performance Table */}
      <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-2xs">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Job Requisition Performance
            </h3>
            <p className="text-[11px] text-slate-500">
              {s.activeJobs} active of {s.totalJobs} total postings
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Applicants</th>
                <th className="px-4 py-3 text-right">Shortlisted</th>
                <th className="px-4 py-3 text-right">Interviewing</th>
                <th className="px-4 py-3 text-right">Hired / Openings</th>
                <th className="px-5 py-3 text-right">Shortlist %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.jobPerformance.map((job) => (
                <tr key={job.jobId} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">
                    <Link
                      to={`/recruiter/jobs/${job.jobId}/pipeline`}
                      className="inline-flex items-center gap-1 hover:text-primary-600"
                    >
                      {job.title}
                      <ArrowUpRight className="w-3 h-3 text-slate-400" />
                    </Link>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        job.status === "PUBLISHED"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {job.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-slate-800">
                    {job.applicants}
                  </td>
                  <td className="px-4 py-3.5 text-right text-slate-600">
                    {job.shortlisted}
                  </td>
                  <td className="px-4 py-3.5 text-right text-slate-600">
                    {job.interviewing}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-emerald-700">
                    {job.hired} / {job.openings}
                  </td>
                  <td className="px-5 py-3.5 text-right font-bold text-primary-700">
                    {job.shortlistRatePct}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
