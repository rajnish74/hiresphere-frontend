import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  LogOut,
  Search,
  ShieldBan,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import { EmptyState, ErrorState, PageLoader } from "@/components/common/states";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { useDebounce } from "@/hooks/useDebounce";
import { adminService } from "@/services/adminService";
import { queryKeys } from "@/lib/queryKeys";
import { getErrorMessage } from "@/lib/errors";
import { timeAgo } from "@/lib/format";
import type { AdminUser, AdminUserRole } from "@/types/admin";
import { AdminPagination } from "../components/AdminPagination";
import { ReasonActionModal } from "../components/ReasonActionModal";

const ROLE_OPTIONS = [
  { value: "ALL", label: "All Roles" },
  { value: "CANDIDATE", label: "Candidates" },
  { value: "RECRUITER", label: "Recruiters" },
  { value: "ADMIN", label: "Admins" },
];

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "ACTIVE", label: "Active Only" },
  { value: "BLOCKED", label: "Blocked Only" },
];

export const AdminUsersPage: React.FC = () => {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [role, setRole] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [page, setPage] = useState(0);
  const [blockTarget, setBlockTarget] = useState<AdminUser | null>(null);
  const [logoutTarget, setLogoutTarget] = useState<AdminUser | null>(null);

  const params = {
    q: debouncedSearch.trim() || undefined,
    role: role === "ALL" ? undefined : (role as AdminUserRole),
    enabled: statusFilter === "ALL" ? undefined : statusFilter === "ACTIVE",
    page,
    size: 15,
  };

  const query = useQuery({
    queryKey: queryKeys.admin.users(params),
    queryFn: () => adminService.listUsers(params),
    select: (res) => res.data,
  });

  const blockMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      adminService.blockUser(id, reason),
    onSuccess: () => {
      toast.success("User blocked & sessions revoked");
      setBlockTarget(null);
      qc.invalidateQueries({ queryKey: queryKeys.admin.all });
    },
    onError: (err) =>
      toast.error("Failed to block user", {
        description: getErrorMessage(err),
      }),
  });

  const unblockMutation = useMutation({
    mutationFn: (id: number) => adminService.unblockUser(id),
    onSuccess: () => {
      toast.success("User unblocked");
      qc.invalidateQueries({ queryKey: queryKeys.admin.all });
    },
    onError: (err) =>
      toast.error("Failed to unblock user", {
        description: getErrorMessage(err),
      }),
  });

  const forceLogoutMutation = useMutation({
    mutationFn: (id: number) => adminService.forceLogoutUser(id),
    onSuccess: () => {
      toast.success("All active sessions revoked for this user.");
      setLogoutTarget(null);
    },
    onError: (err) =>
      toast.error("Could not revoke sessions", {
        description: getErrorMessage(err),
      }),
  });

  const data = query.data;
  const items = data?.content ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-16">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900">
          User Management
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Search accounts, revoke compromised sessions, and block or restore
          user access instantly.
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
            placeholder="Search by name or email..."
            className="h-10 rounded-xl bg-white pl-9 text-xs"
          />
        </div>

        <CustomDropdown
          value={role}
          onChange={(v) => {
            setRole(v);
            setPage(0);
          }}
          options={ROLE_OPTIONS}
          className="w-full sm:w-44"
          buttonClassName="h-10"
        />

        <CustomDropdown
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v);
            setPage(0);
          }}
          options={STATUS_OPTIONS}
          className="w-full sm:w-44"
          buttonClassName="h-10"
        />
      </div>

      {query.isLoading ? (
        <PageLoader label="Loading users..." />
      ) : query.isError ? (
        <ErrorState
          message={getErrorMessage(query.error)}
          onRetry={() => query.refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No matching users"
          description="Try clearing your search query or changing the role filter."
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-slate-900">{u.fullName}</p>
                      <p className="text-[11px] text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {u.enabled ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700">
                          <ShieldBan className="h-3 w-3" /> Blocked
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">
                      {timeAgo(u.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {u.role === "ADMIN" ? (
                        <span className="text-[11px] text-slate-400">
                          Protected
                        </span>
                      ) : u.enabled ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setLogoutTarget(u)}
                            title="Force logout user from all devices"
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-2.5 text-xs font-bold text-amber-800 transition-colors hover:bg-amber-100"
                          >
                            <LogOut className="h-3.5 w-3.5" /> Logout
                          </button>
                          <button
                            type="button"
                            onClick={() => setBlockTarget(u)}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-rose-300 bg-rose-50 px-3 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-100"
                          >
                            <ShieldBan className="h-3.5 w-3.5" /> Block
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={unblockMutation.isPending}
                          onClick={() => unblockMutation.mutate(u.id)}
                          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-emerald-300 bg-emerald-50 px-3 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-50"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" /> Unblock
                        </button>
                      )}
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

      <ConfirmationModal
        isOpen={Boolean(logoutTarget)}
        title={`Force logout ${logoutTarget?.fullName ?? "user"}?`}
        description="This immediately signs them out from every browser and device. Their account remains active and they can sign back in."
        confirmLabel="Yes, Force Logout"
        variant="danger"
        isLoading={forceLogoutMutation.isPending}
        onConfirm={() => {
          if (logoutTarget) forceLogoutMutation.mutate(logoutTarget.id);
        }}
        onCancel={() => setLogoutTarget(null)}
      />

      <ReasonActionModal
        isOpen={Boolean(blockTarget)}
        title={`Block ${blockTarget?.fullName ?? "User"}?`}
        description="Blocking immediately revokes their active tokens and notifies them by email."
        confirmLabel="Block User"
        isSubmitting={blockMutation.isPending}
        onCancel={() => setBlockTarget(null)}
        onConfirm={(reason) => {
          if (blockTarget) {
            blockMutation.mutate({ id: blockTarget.id, reason });
          }
        }}
      />
    </div>
  );
};
