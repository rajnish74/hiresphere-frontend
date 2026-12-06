import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, FileCheck2, Search } from "lucide-react";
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

function badgeTone(status: AdminApplicationStatus): string {
  switch (status) {
    case "HIRED":
      return "border-teal-200 bg-teal-50 text-teal-700";
    case "OFFER":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "INTERVIEW":
      return "border-violet-200 bg-violet-50 text-violet-700";
    case "SHORTLISTED":
      return "border-amber-200 bg-amber-50 text-amber-700";
    case "REJECTED":
      return "border-rose-200 bg-rose-50 text-rose-700";
    case "APPLIED":
      return "border-primary-200 bg-primary-50 text-primary-700";
    default:
      return "border-slate-200 bg-slate-100 text-slate-600";
  }
}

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

  const data = query.data;
  const items = data?.content ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-16">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900">
          Placements & Applications Ledger
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Track which companies hired or extended offers across the platform.
        </p>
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
                {items.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-slate-900">
                        {app.candidateName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {app.candidateHeadline ||
                          `User #${app.candidateUserId}`}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <a
                        href={`/jobs/${app.jobId}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-slate-800 hover:text-primary-600"
                      >
                        <span>{app.jobTitle}</span>
                        <ExternalLink className="h-3 w-3 text-slate-400" />
                      </a>
                    </td>
                    <td className="px-4 py-3.5">
                      <a
                        href={`/companies/${app.companyId}`}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-slate-600 hover:text-primary-600 hover:underline"
                      >
                        {app.companyName}
                      </a>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${badgeTone(app.status)}`}
                      >
                        {humanizeEnum(app.status)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right text-slate-400">
                      {timeAgo(app.appliedAt)}
                    </td>
                  </tr>
                ))}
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
