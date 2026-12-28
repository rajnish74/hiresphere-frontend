import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, ExternalLink, Flag, Info, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { EmptyState, ErrorState, PageLoader } from "@/components/common/states";
import { adminService } from "@/services/adminService";
import { queryKeys } from "@/lib/queryKeys";
import { getErrorMessage } from "@/lib/errors";
import { humanizeEnum, timeAgo } from "@/lib/format";
import type { AdminJobReport, AdminReportStatus } from "@/types/admin";
import { AdminPagination } from "../components/AdminPagination";
import { ReasonActionModal } from "../components/ReasonActionModal";

const REPORT_TABS: { value: AdminReportStatus; label: string }[] = [
  { value: "OPEN", label: "Open Queue" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "DISMISSED", label: "Dismissed" },
];

export const AdminJobReportsPage: React.FC = () => {
  const qc = useQueryClient();
  const [status, setStatus] = useState<AdminReportStatus>("OPEN");
  const [page, setPage] = useState(0);
  const [modalAction, setModalAction] = useState<{
    type: "RESOLVE" | "DISMISS";
    report: AdminJobReport;
  } | null>(null);

  const query = useQuery({
    queryKey: queryKeys.admin.reports(status, page),
    queryFn: () => adminService.listJobReports(status, page, 15),
    select: (res) => res.data,
  });

  const action = useMutation({
    mutationFn: async ({
      type,
      id,
      reason,
      hideJob,
    }: {
      type: "RESOLVE" | "DISMISS";
      id: number;
      reason: string;
      hideJob: boolean;
    }) =>
      type === "RESOLVE"
        ? adminService.resolveJobReport(id, reason, hideJob)
        : adminService.dismissJobReport(id, reason),
    onSuccess: (_d, vars) => {
      toast.success(
        vars.type === "RESOLVE"
          ? "Report resolved — reporter (and employer if hidden) notified."
          : "Report dismissed — reporter notified.",
      );
      setModalAction(null);
      qc.invalidateQueries({ queryKey: queryKeys.admin.all });
    },
    onError: (err) =>
      toast.error("Action failed", { description: getErrorMessage(err) }),
  });

  const data = query.data;
  const items = data?.content ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-16">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900">
          Job Reports Queue
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Inspect flagged postings, verify policy violations, and close the loop
          with reporters and employers.
        </p>
      </div>

      {/* Verification & Auto-Notify Workflow Hint */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-xs text-indigo-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
        <p className="leading-relaxed">
          <strong className="font-bold">Moderation Workflow:</strong> Click{" "}
          <strong>Inspect Job</strong> to verify the live listing first. When
          you <strong>Resolve</strong> or <strong>Dismiss</strong>, the reporter
          automatically receives an email &amp; in-app update. If you hide the
          job, the employer is also notified with your moderation reason.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {REPORT_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              setStatus(tab.value);
              setPage(0);
            }}
            className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
              status === tab.value
                ? "bg-slate-900 text-white shadow-xs"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {query.isLoading ? (
        <PageLoader label="Loading job reports..." />
      ) : query.isError ? (
        <ErrorState
          message={getErrorMessage(query.error)}
          onRetry={() => query.refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Flag className="h-6 w-6" />}
          title={`No ${status.toLowerCase()} reports`}
          description="Flagged job postings will appear here for moderation."
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="divide-y divide-slate-100">
            {items.map((r) => (
              <div
                key={r.id}
                className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-slate-50/60 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`/jobs/${r.jobId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 hover:text-indigo-600"
                    >
                      <span>{r.jobTitle}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-indigo-400" />
                    </a>
                    <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700">
                      {humanizeEnum(r.reason)}
                    </span>
                    {r.openReportsForJob > 1 && (
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        {r.openReportsForJob} open reports
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500">
                    Reported by{" "}
                    <strong className="text-slate-700">
                      {r.reporterEmail}
                    </strong>{" "}
                    · {timeAgo(r.createdAt)}
                  </p>

                  {r.details && (
                    <p className="rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs text-slate-700">
                      {r.details}
                    </p>
                  )}

                  {r.resolutionNote && (
                    <p className="rounded-lg border border-indigo-200 bg-indigo-50/50 px-3 py-1.5 text-[11px] text-indigo-900">
                      <strong>Admin Note:</strong> {r.resolutionNote}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <a
                    href={`/jobs/${r.jobId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                  >
                    Inspect Job <ExternalLink className="h-3 w-3" />
                  </a>

                  {status === "OPEN" && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setModalAction({ type: "RESOLVE", report: r })
                        }
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setModalAction({ type: "DISMISS", report: r })
                        }
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Dismiss
                      </button>
                    </>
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
        isOpen={Boolean(modalAction)}
        title={
          modalAction?.type === "RESOLVE"
            ? `Resolve report for "${modalAction.report.jobTitle}"`
            : `Dismiss report for "${modalAction?.report.jobTitle}"`
        }
        description={
          modalAction?.type === "RESOLVE"
            ? "The reporter will be notified automatically via email & in-app alert. If you hide the job, the employer is also notified with your note."
            : "Explain why this report is being dismissed. The reporter will automatically receive a status update."
        }
        confirmLabel={
          modalAction?.type === "RESOLVE"
            ? "Resolve & Notify"
            : "Dismiss & Notify"
        }
        variant={modalAction?.type === "RESOLVE" ? "primary" : "danger"}
        checkboxLabel={
          modalAction?.type === "RESOLVE"
            ? "Also hide this job from public search & notify employer"
            : undefined
        }
        defaultChecked={modalAction?.type === "RESOLVE"}
        isSubmitting={action.isPending}
        onCancel={() => setModalAction(null)}
        onConfirm={(reason, hideJob) => {
          if (!modalAction) return;
          action.mutate({
            type: modalAction.type,
            id: modalAction.report.id,
            reason,
            hideJob,
          });
        }}
      />
    </div>
  );
};
