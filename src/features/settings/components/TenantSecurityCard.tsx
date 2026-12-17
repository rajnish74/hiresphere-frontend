import React from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { tenantSecurityService } from "@/services/tenantSecurityService";

export const TenantSecurityCard: React.FC = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["recruiter", "tenant", "security-posture"],
    queryFn: tenantSecurityService.getPosture,
  });

  if (isLoading) {
    return <div className="h-32 animate-pulse rounded-2xl bg-slate-100" />;
  }
  if (isError || !data) return null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Multi-Tenant Workspace Isolation
            </h3>
            <p className="text-xs text-slate-500">
              {data.companyName} · Scope{" "}
              <span className="font-mono font-bold text-slate-700">
                {data.tenantCode}
              </span>
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
          <Lock className="h-3 w-3" />
          {data.isolationMode.replaceAll("_", " ")}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Isolated Jobs", value: data.scopedJobsCount },
          {
            label: "Isolated Applications",
            value: data.scopedApplicationsCount,
          },
          { label: "Isolated Interviews", value: data.scopedInterviewsCount },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-center"
          >
            <p className="text-[11px] font-semibold text-slate-500">
              {item.label}
            </p>
            <p className="mt-1 text-lg font-black text-slate-900">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-slate-700">
        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          ThreadLocal TenantContext + Guard
        </span>
        {data.rbacEnforced && (
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Workspace RBAC Enforced
          </span>
        )}
        {data.mdcTracingEnabled && (
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            MDC Audit Log Tracing
          </span>
        )}
      </div>
    </section>
  );
};
