import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Briefcase, ExternalLink, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import { EmptyState, ErrorState, PageLoader } from "@/components/common/states";
import { adminService } from "@/services/adminService";
import { queryKeys } from "@/lib/queryKeys";
import { getErrorMessage } from "@/lib/errors";
import { timeAgo } from "@/lib/format";
import type { AdminJob, AdminJobStatus } from "@/types/admin";
import { AdminPagination } from "../components/AdminPagination";
import { ReasonActionModal } from "../components/ReasonActionModal";

const VISIBILITY_OPTIONS = [
  { value: "ALL", label: "All Visibility" },
  { value: "VISIBLE", label: "Visible Only" },
  { value: "HIDDEN", label: "Hidden Only" },
];

const JOB_STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "PUBLISHED", label: "Published" },
  { value: "DRAFT", label: "Draft" },
  { value: "CLOSED", label: "Closed" },
];

const STATUS_BADGE_STYLES: Record<string, string> = {
  PUBLISHED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  DRAFT: "border-amber-200 bg-amber-50 text-amber-700",
  CLOSED: "border-slate-200 bg-slate-100 text-slate-600",
};

export const AdminJobsPage: React.FC = () => {
  const qc = useQueryClient();
  const [visibility, setVisibility] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(0);
  const [hideTarget, setHideTarget] = useState<AdminJob | null>(null);

  const params = {
    hidden: visibility === "ALL" ? undefined : visibility === "HIDDEN",
    status: status === "ALL" ? undefined : (status as AdminJobStatus),
    page,
    size: 15,
  };

  const query = useQuery({
    queryKey: queryKeys.admin.jobs(params),
    queryFn: () => adminService.listJobs(params),
    select: (res) => res.data,
  });

  const hideMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      adminService.hideJob(id, reason),
    onSuccess: () => {
      toast.success("Job hidden from public search");
      setHideTarget(null);
      qc.invalidateQueries({ queryKey: queryKeys.admin.all });
    },
    onError: (err) =>
      toast.error("Failed to hide job", { description: getErrorMessage(err) }),
  });

  const unhideMutation = useMutation({
    mutationFn: (id: number) => adminService.unhideJob(id),
    onSuccess: () => {
      toast.success("Job is visible again");
      qc.invalidateQueries({ queryKey: queryKeys.admin.all });
    },
    onError: (err) =>
      toast.error("Failed to unhide job", {
        description: getErrorMessage(err),
      }),
  });

  const data = query.data;
  const items = data?.content ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-16">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900">
          Job Moderation
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Inspect live postings, hide spam or policy-violating listings, and
          notify employers.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <CustomDropdown
          value={visibility}
          onChange={(v) => {
            setVisibility(v);
            setPage(0);
          }}
          options={VISIBILITY_OPTIONS}
          className="w-44"
          buttonClassName="h-10"
        />

        <CustomDropdown
          value={status}
          onChange={(v) => {
            setStatus(v);
            setPage(0);
          }}
          options={JOB_STATUS_OPTIONS}
          className="w-44"
          buttonClassName="h-10"
        />
      </div>

      {query.isLoading ? (
        <PageLoader label="Loading jobs..." />
      ) : query.isError ? (
        <ErrorState
          message={getErrorMessage(query.error)}
          onRetry={() => query.refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="h-6 w-6" />}
          title="No matching jobs"
          description="Try adjusting your visibility or status filters."
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="divide-y divide-slate-100">
            {items.map((job) => (
              <div
                key={job.id}
                className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`/jobs/${job.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 transition-colors hover:text-indigo-600"
                    >
                      <span>{job.title}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-indigo-400" />
                    </a>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                        STATUS_BADGE_STYLES[job.status] ??
                        "border-slate-200 bg-slate-100 text-slate-600"
                      }`}
                    >
                      {job.status === "PUBLISHED" && (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      )}
                      {job.status}
                    </span>
                    {job.hidden && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700">
                        <EyeOff className="h-3 w-3" /> Hidden
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    <a
                      href={`/companies/${job.companyId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-indigo-600 hover:underline"
                    >
                      {job.companyName}
                    </a>{" "}
                    · Posted {timeAgo(job.createdAt)}
                  </p>
                  {job.moderationReason && (
                    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] text-amber-800">
                      Moderation reason: {job.moderationReason}
                    </p>
                  )}
                </div>

                <div className="shrink-0">
                  {job.hidden ? (
                    <button
                      type="button"
                      disabled={unhideMutation.isPending}
                      onClick={() => unhideMutation.mutate(job.id)}
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-50"
                    >
                      <Eye className="h-3.5 w-3.5" /> Unhide Job
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setHideTarget(job)}
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-100"
                    >
                      <EyeOff className="h-3.5 w-3.5" /> Hide Job
                    </button>
                  )}
                </div>
              </div>
            ))}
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

      <ReasonActionModal
        isOpen={Boolean(hideTarget)}
        title={`Hide "${hideTarget?.title ?? "Job"}"?`}
        description="Hidden jobs are immediately removed from public search and recommendations."
        confirmLabel="Hide Job"
        isSubmitting={hideMutation.isPending}
        onCancel={() => setHideTarget(null)}
        onConfirm={(reason) => {
          if (hideTarget) {
            hideMutation.mutate({ id: hideTarget.id, reason });
          }
        }}
      />
    </div>
  );
};
