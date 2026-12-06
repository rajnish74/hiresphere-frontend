import React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Building2,
  ExternalLink,
  FileCheck2,
  Globe,
  Loader2,
  MapPin,
  X,
} from "lucide-react";
import { adminService } from "@/services/adminService";
import { queryKeys } from "@/lib/queryKeys";
import { humanizeEnum, timeAgo } from "@/lib/format";
import type { AdminCompany } from "@/types/admin";

interface AdminCompanyDrawerProps {
  company: AdminCompany | null;
  onClose: () => void;
}

export const AdminCompanyDrawer: React.FC<AdminCompanyDrawerProps> = ({
  company,
  onClose,
}) => {
  const appsQuery = useQuery({
    queryKey: queryKeys.admin.applications({
      companyId: company?.id,
      page: 0,
      size: 10,
    }),
    queryFn: () =>
      adminService.listApplications({
        companyId: company!.id,
        page: 0,
        size: 10,
      }),
    enabled: Boolean(company?.id),
    select: (res) => res.data,
  });

  if (!company) return null;

  const apps = appsQuery.data?.content ?? [];
  const totalApps = appsQuery.data?.totalElements ?? 0;

  return (
    <div className="fixed inset-0 z-50 flex justify-end overflow-hidden">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs animate-in fade-in"
      />

      <div className="relative z-10 flex h-full w-full max-w-lg flex-col overflow-hidden bg-white shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/70 p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-600 text-white shadow-xs">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  {company.name}
                </h3>
                <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-700">
                  {company.status}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Owner: {company.ownerEmail}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl p-1.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Meta Chips */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            {company.industry && (
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold">
                {company.industry}
              </span>
            )}
            {company.location && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-medium">
                <MapPin className="h-3 w-3 text-slate-400" />
                {company.location}
              </span>
            )}
            {company.website && (
              <a
                href={company.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-primary-200 bg-primary-50 px-2.5 py-1 font-semibold text-primary-700 hover:bg-primary-100"
              >
                <Globe className="h-3 w-3" />
                Website
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            )}
            <a
              href={`/companies/${company.id}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:border-primary-300 hover:text-primary-600"
            >
              Public Page
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </div>

          {/* Description */}
          {company.description && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                About Organization
              </p>
              <p className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs leading-relaxed text-slate-700 whitespace-pre-wrap">
                {company.description}
              </p>
            </div>
          )}

          {company.rejectionReason && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              <strong>Moderation Note:</strong> {company.rejectionReason}
            </p>
          )}

          {/* Company Applications & Hires */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <FileCheck2 className="h-3.5 w-3.5 text-primary-600" />
                Hiring & Applications ({totalApps})
              </p>
              <span className="text-[11px] text-slate-400">
                Registered {timeAgo(company.createdAt)}
              </span>
            </div>

            {appsQuery.isLoading ? (
              <div className="flex items-center justify-center py-8 text-slate-400">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : apps.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-400">
                No applications received for this company yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white">
                {apps.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between gap-3 p-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-900">
                        {a.candidateName}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {a.jobTitle} · {timeAgo(a.appliedAt)}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                      {humanizeEnum(a.status)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
