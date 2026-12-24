import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  Eye,
  Globe,
  MapPin,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { EmptyState, ErrorState, PageLoader } from "@/components/common/states";
import { adminService } from "@/services/adminService";
import { queryKeys } from "@/lib/queryKeys";
import { getErrorMessage } from "@/lib/errors";
import { timeAgo } from "@/lib/format";
import type { AdminCompany, AdminCompanyStatus } from "@/types/admin";
import { AdminPagination } from "../components/AdminPagination";
import { ReasonActionModal } from "../components/ReasonActionModal";
import { AdminCompanyDrawer } from "../components/AdminCompanyDrawer";

const STATUS_TABS: { value: AdminCompanyStatus; label: string }[] = [
  { value: "PENDING", label: "Pending Review" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "SUSPENDED", label: "Suspended" },
];

export const AdminCompaniesPage: React.FC = () => {
  const qc = useQueryClient();
  const [status, setStatus] = useState<AdminCompanyStatus>("PENDING");
  const [page, setPage] = useState(0);
  const [modalAction, setModalAction] = useState<{
    type: "REJECT" | "SUSPEND";
    company: AdminCompany;
  } | null>(null);
  const [inspectCompany, setInspectCompany] = useState<AdminCompany | null>(
    null,
  );

  const query = useQuery({
    queryKey: queryKeys.admin.companies(status, page),
    queryFn: () => adminService.listCompanies(status, page, 15),
    select: (res) => res.data,
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: queryKeys.admin.all });
  };

  const approve = useMutation({
    mutationFn: (id: number) => adminService.approveCompany(id),
    onSuccess: () => {
      toast.success("Company approved");
      invalidate();
    },
    onError: (err) =>
      toast.error("Failed to approve", { description: getErrorMessage(err) }),
  });

  const rejectOrSuspend = useMutation({
    mutationFn: async ({
      type,
      id,
      reason,
    }: {
      type: "REJECT" | "SUSPEND";
      id: number;
      reason: string;
    }) =>
      type === "REJECT"
        ? adminService.rejectCompany(id, reason)
        : adminService.suspendCompany(id, reason),
    onSuccess: (_d, vars) => {
      toast.success(
        vars.type === "REJECT" ? "Company rejected" : "Company suspended",
      );
      setModalAction(null);
      invalidate();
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
          Company Verification
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Inspect employer details before approving, or reject/suspend violators
          with an emailed reason.
        </p>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {STATUS_TABS.map((tab) => (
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
        <PageLoader label="Loading companies..." />
      ) : query.isError ? (
        <ErrorState
          message={getErrorMessage(query.error)}
          onRetry={() => query.refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-6 w-6" />}
          title={`No ${status.toLowerCase()} companies`}
          description="Companies matching this verification status will appear here."
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="divide-y divide-slate-100">
            {items.map((company) => (
              <div
                key={company.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setInspectCompany(company)}
                      className="cursor-pointer text-left text-sm font-bold text-slate-900 transition-colors hover:text-primary-600"
                    >
                      {company.name}
                    </button>
                    {company.industry && (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        {company.industry}
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400">
                      · {timeAgo(company.createdAt)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span>Owner: {company.ownerEmail}</span>
                    {company.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-slate-400" />
                        {company.location}
                      </span>
                    )}
                    {company.website && (
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-primary-600 hover:underline"
                      >
                        <Globe className="h-3 w-3" />
                        Website
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    )}
                  </div>

                  {company.rejectionReason && (
                    <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] text-rose-700">
                      Reason: {company.rejectionReason}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setInspectCompany(company)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-700"
                  >
                    <Eye className="h-3.5 w-3.5" /> Details
                  </button>

                  {(status === "PENDING" ||
                    status === "REJECTED" ||
                    status === "SUSPENDED") && (
                    <button
                      type="button"
                      disabled={approve.isPending}
                      onClick={() => approve.mutate(company.id)}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                    </button>
                  )}

                  {status === "PENDING" && (
                    <button
                      type="button"
                      onClick={() =>
                        setModalAction({ type: "REJECT", company })
                      }
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-rose-300 bg-rose-50 px-3 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-100"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </button>
                  )}

                  {status === "APPROVED" && (
                    <button
                      type="button"
                      onClick={() =>
                        setModalAction({ type: "SUSPEND", company })
                      }
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-rose-300 bg-rose-50 px-3 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-100"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" /> Suspend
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
        isOpen={Boolean(modalAction)}
        title={
          modalAction?.type === "REJECT"
            ? `Reject ${modalAction.company.name}?`
            : `Suspend ${modalAction?.company.name}?`
        }
        description={
          modalAction?.type === "REJECT"
            ? "The recruiter will receive an email with this rejection reason."
            : "Suspending hides their openings and prevents posting new jobs."
        }
        confirmLabel={
          modalAction?.type === "REJECT" ? "Reject Company" : "Suspend Company"
        }
        isSubmitting={rejectOrSuspend.isPending}
        onCancel={() => setModalAction(null)}
        onConfirm={(reason) => {
          if (!modalAction) return;
          rejectOrSuspend.mutate({
            type: modalAction.type,
            id: modalAction.company.id,
            reason,
          });
        }}
      />

      <AdminCompanyDrawer
        company={inspectCompany}
        onClose={() => setInspectCompany(null)}
      />
    </div>
  );
};
