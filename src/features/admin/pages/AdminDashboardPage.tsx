import React from "react";
import { useAuth } from "@/context/AuthContext";
import { getTimeGreeting } from "@/lib/greeting";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Briefcase,
  Building2,
  FileCheck2,
  RefreshCw,
  Users,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ErrorState, PageLoader } from "@/components/common/states";
import { adminService } from "@/services/adminService";
import { queryKeys } from "@/lib/queryKeys";
import { getErrorMessage } from "@/lib/errors";
import { PriorityQueuesRow } from "../components/overview/PriorityQueuesRow";
import { PlatformBreakdownRow } from "../components/overview/PlatformBreakdownRow";
import { RecentAuditCard } from "../components/overview/RecentAuditCard";
import { PlatformTrendsCard } from "../components/overview/PlatformTrendsCard";
import { AdminRiskAlertsCard } from "../components/overview/AdminRiskAlertsCard";
import { AdminFeatureFlagsCard } from "../components/AdminFeatureFlagsCard";
import { AdminSpamGuardCard } from "../components/AdminSpamGuardCard";

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { greeting, dateLabel } = getTimeGreeting(user?.fullName, "Admin");

  const statsQuery = useQuery({
    queryKey: queryKeys.admin.stats,
    queryFn: adminService.getStats,
    select: (res) => res.data,
  });

  const aiHealthQuery = useQuery({
    queryKey: queryKeys.admin.aiHealth,
    queryFn: adminService.getAiHealth,
    select: (res) => res.data,
    retry: false,
  });

  const openReportsQuery = useQuery({
    queryKey: queryKeys.admin.reports("OPEN", 0),
    queryFn: () => adminService.listJobReports("OPEN", 0, 1),
    select: (res) => res.data.totalElements,
  });

  const recentAuditQuery = useQuery({
    queryKey: queryKeys.admin.auditLogs({ page: 0, size: 5 }),
    queryFn: () => adminService.listAuditLogs({ page: 0, size: 5 }),
    select: (res) => res.data.content,
  });

  if (statsQuery.isLoading) {
    return <PageLoader label="Loading platform telemetry..." />;
  }

  if (statsQuery.isError || !statsQuery.data) {
    return (
      <ErrorState
        message={getErrorMessage(
          statsQuery.error,
          "Could not load admin stats.",
        )}
        onRetry={() => statsQuery.refetch()}
      />
    );
  }

  const s = statsQuery.data;
  const pendingCompanies = s.companies?.PENDING ?? 0;

  const kpis = [
    {
      label: "Total Users",
      value: s.users.total,
      sub: `+${s.users.newLast7Days} this week · ${s.users.blocked} blocked`,
      icon: Users,
      tone: "bg-primary-50 text-primary-600",
      to: "/admin/users",
    },
    {
      label: "Verified Companies",
      value: s.companies?.APPROVED ?? 0,
      sub: `${pendingCompanies} pending approval`,
      icon: Building2,
      tone: "bg-emerald-50 text-emerald-600",
      to: "/admin/companies",
    },
    {
      label: "Live Jobs",
      value: s.jobs?.byStatus?.PUBLISHED ?? 0,
      sub: `${s.jobs?.hidden ?? 0} hidden by moderation`,
      icon: Briefcase,
      tone: "bg-blue-50 text-blue-600",
      to: "/admin/jobs",
    },
    {
      label: "Applications",
      value: s.applications.total,
      sub: `+${s.applications.newLast7Days} in last 7 days`,
      icon: FileCheck2,
      tone: "bg-violet-50 text-violet-600",
      to: "/admin/audit-logs",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-16">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            {greeting}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            {dateLabel} · Platform Operations Overview — real-time trust, moderation queues, and AI
            health.
          </p>
        </div>

        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            statsQuery.refetch();
            aiHealthQuery.refetch();
            openReportsQuery.refetch();
            recentAuditQuery.refetch();
          }}
          className="h-9 cursor-pointer self-start rounded-xl px-3.5 text-xs font-semibold sm:self-auto"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${statsQuery.isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      <PriorityQueuesRow
        pendingCompanies={pendingCompanies}
        openReports={openReportsQuery.data ?? 0}
        aiHealth={aiHealthQuery.data}
      />

      <AdminRiskAlertsCard />
      <AdminFeatureFlagsCard />
      <AdminSpamGuardCard />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(({ label, value, sub, icon: Icon, tone, to }) => (
          <Card
            key={label}
            onClick={() => navigate(to)}
            className="cursor-pointer space-y-3 p-5 transition-all hover:border-primary-200 hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">{label}</span>
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-xl ${tone}`}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <div>
              <p className="text-2xl font-black text-slate-900">
                {value.toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">{sub}</p>
            </div>
          </Card>
        ))}
      </div>
      <PlatformTrendsCard />

      <PlatformBreakdownRow stats={s} />

      <RecentAuditCard items={recentAuditQuery.data ?? []} />
    </div>
  );
};
