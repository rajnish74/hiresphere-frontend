import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Award,
  Building2,
  CalendarClock,
  ExternalLink,
  FileCheck2,
  Search,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import { EmptyState, ErrorState, PageLoader } from "@/components/common/states";
import { useDebounce } from "@/hooks/useDebounce";
import { adminService } from "@/services/adminService";
import { queryKeys } from "@/lib/queryKeys";
import { getErrorMessage } from "@/lib/errors";
import { humanizeEnum, timeAgo } from "@/lib/format";
import type { AdminApplicationStatus } from "@/types/admin";
import { AdminPagination } from "../components/AdminPagination";

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Stages" },
  { value: "HIRED", label: "Hired" },
  { value: "OFFER", label: "Offer Extended" },
  { value: "INTERVIEW", label: "Interviewing" },
  { value: "SHORTLISTED", label: "Shortlisted" },
  { value: "APPLIED", label: "Applied" },
  { value: "REJECTED", label: "Declined" },
  { value: "WITHDRAWN", label: "Withdrawn" },
];

function badgeTone(status: AdminApplicationStatus): {
  pill: string;
  dot: string;
} {
  switch (status) {
    case "HIRED":
      return {
        pill: "border-emerald-200 bg-emerald-50 text-emerald-700",
        dot: "bg-emerald-500",
      };
    case "OFFER":
      return {
        pill: "border-teal-200 bg-teal-50 text-teal-700",
        dot: "bg-teal-500",
      };
    case "INTERVIEW":
      return {
        pill: "border-violet-200 bg-violet-50 text-violet-700",
        dot: "bg-violet-500",
      };
    case "SHORTLISTED":
      return {
        pill: "border-amber-200 bg-amber-50 text-amber-700",
        dot: "bg-amber-500",
      };
    case "REJECTED":
      return {
        pill: "border-rose-200 bg-rose-50 text-rose-700",
        dot: "bg-rose-500",
      };
    case "APPLIED":
      return {
        pill: "border-indigo-200 bg-indigo-50 text-indigo-700",
        dot: "bg-indigo-500",
      };
    default:
      return {
        pill: "border-slate-200 bg-slate-100 text-slate-600",
        dot: "bg-slate-400",
      };
  }
}

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("") || "?";

export const AdminApplicationsPage: React.FC = () => {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(0);

  const params = {
    q: debouncedSearch.trim() || undefined,
    status: status === "ALL" ? undefined : (status as AdminApplicationStatus),
    page,
    size: 15,
  };

  const query = useQuery({
    queryKey: queryKeys.admin.applications(params),
    queryFn: () => adminService.listApplications(params),
    select: (res) => res.data,
  });

  const statsQuery = useQuery({
    queryKey: queryKeys.admin.stats,
    queryFn: adminService.getStats,
    select: (res) => res.data.applications,
  });

  const data = query.data;
  const items = data?.content ?? [];
  const appStats = statsQuery.data;

  const kpis = [
    {
      label: "Total Applications",
      value: appStats?.total ?? data?.totalElements ?? 0,
      icon: FileCheck2,
      box: "bg-indigo-50 text-indigo-600",
      num: "text-slate-900",
    },
    {
      label: "Confirmed Hires",
      value: appStats?.byStatus?.HIRED ?? 0,
      icon: Award,
      box: "bg-emerald-50 text-emerald-600",
      num: "text-emerald-700",
    },
    {
      label: "Offers Extended",
      value: appStats?.byStatus?.OFFER ?? 0,
      icon: Sparkles,
      box: "bg-teal-50 text-teal-600",
      num: "text-teal-700",
    },
    {
      label: "Active Interviews",
      value: appStats?.byStatus?.INTERVIEW ?? 0,
      icon: CalendarClock,
      box: "bg-violet-50 text-violet-600",
      num: "text-violet-700",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-16">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900">
          Placements &amp; Applications Ledger
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Track confirmed hires, active interviews, and employer offers across
          the platform.
        </p>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, box, num }) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">{label}</span>
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-xl ${box}`}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className={`mt-2 text-2xl font-black ${num}`}>
              {value.toLocaleString("en-IN")}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            placeholder="Search by candidate, job title, or company..."
            className="h-10 rounded-xl bg-white pl-9 text-xs"
          />
        </div>

        <CustomDropdown
          value={status}
          onChange={(v) => {
            setStatus(v);
            setPage(0);
          }}
          options={STATUS_OPTIONS}
          className="w-full sm:w-48"
          buttonClassName="h-10"
        />
      </div>

      {query.isLoading ? (
        <PageLoader label="Loading placements ledger..." />
      ) : query.isError ? (
        <ErrorState
          message={getErrorMessage(query.error)}
          onRetry={() => query.refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<FileCheck2 className="h-6 w-6" />}
          title="No matching applications"
          description="Try changing the stage filter or search query."
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3">Candidate</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Company</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-5 py-3 text-right">Applied</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((app) => {
                  const tone = badgeTone(app.status);
                  return (
                    <tr
                      key={app.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-extrabold text-indigo-700">
                            {getInitials(app.candidateName)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-bold text-slate-900">
                              {app.candidateName}
                            </p>
                            <p className="truncate text-[11px] text-slate-500">
                              {app.candidateHeadline ||
                                `User #${app.candidateUserId}`}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <a
                          href={`/jobs/${app.jobId}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 font-semibold text-slate-800 hover:text-indigo-600"
                        >
                          <span>{app.jobTitle}</span>
                          <ExternalLink className="h-3 w-3 text-indigo-400" />
                        </a>
                      </td>
                      <td className="px-4 py-3.5">
                        <a
                          href={`/companies/${app.companyId}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                        >
                          <Building2 className="h-3 w-3 text-slate-400" />
                          {app.companyName}
                        </a>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${tone.pill}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${tone.dot}`}
                          />
                          {humanizeEnum(app.status)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-medium text-slate-500">
                        {timeAgo(app.appliedAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {data && (
            <AdminPagination
              page={data.page}
              totalPages={data.totalPages}
              totalElements={data.totalElements}
              onPageChange={setPage}
            />
          )}
        </Card>
      )}
    </div>
  );
};
