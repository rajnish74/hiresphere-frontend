import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Flag, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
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
        vars.type === "RESOLVE" ? "Report resolved" : "Report dismissed",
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
    <div className="mx-auto max-w-7xl space-y-6 pb-16">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900">
          Job Reports Queue
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Review candidate-flagged job postings and optionally hide violating
          jobs.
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
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      {r.jobTitle}
                    </h3>
                    <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700">
                      {humanizeEnum(r.reason)}
                    </span>
                    {r.openReportsForJob > 1 && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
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
                    <p className="rounded-lg border border-primary-200 bg-primary-50/50 px-3 py-1.5 text-[11px] text-primary-800">
                      Resolution note: {r.resolutionNote}
                    </p>
                  )}
                </div>

                {status === "OPEN" && (
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() =>
                        setModalAction({ type: "RESOLVE", report: r })
                      }
                      className="h-8 cursor-pointer rounded-xl px-3 text-xs font-bold"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setModalAction({ type: "DISMISS", report: r })
                      }
                      className="h-8 cursor-pointer rounded-xl px-3 text-xs font-semibold text-slate-600"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Dismiss
                    </Button>
                  </div>
                )}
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
            ? "Add a resolution note. You can also hide this job from public search."
            : "Explain why this report is being dismissed."
        }
        confirmLabel={
          modalAction?.type === "RESOLVE" ? "Resolve Report" : "Dismiss Report"
        }
        variant={modalAction?.type === "RESOLVE" ? "primary" : "danger"}
        checkboxLabel={
          modalAction?.type === "RESOLVE"
            ? "Also hide this job from public search"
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
