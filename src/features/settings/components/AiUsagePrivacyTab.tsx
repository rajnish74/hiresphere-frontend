import React from "react";
import {
  CheckCircle2,
  Clock,
  FileSearch,
  Gauge,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAiQuota } from "@/features/ai/hooks/useCandidateAi";

function formatReset(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Midnight UTC";
  return d.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const AiUsagePrivacyTab: React.FC = () => {
  const { data: quota, isLoading, isError, refetch, isFetching } = useAiQuota();

  const usedPercent =
    quota && quota.dailyTokenLimit > 0
      ? Math.min(
          100,
          Math.round((quota.usedToday / quota.dailyTokenLimit) * 100),
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Daily AI Allowance */}
      <Card className="p-6 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Daily AI Allowance
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Used for AI resume skill extraction and personalized job match
                explanations.
              </p>
            </div>
          </div>

          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isFetching}
            onClick={() => refetch()}
            className="h-8 cursor-pointer rounded-xl px-3 text-xs"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>

        {isLoading ? (
          <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
        ) : isError || !quota ? (
          <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
            AI quota details are currently unavailable.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">
                  {quota.remaining.toLocaleString()} tokens remaining
                </span>
                <span className="text-slate-500">
                  {quota.usedToday.toLocaleString()} /{" "}
                  {quota.dailyTokenLimit.toLocaleString()} used ({usedPercent}%)
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    usedPercent >= 90
                      ? "bg-rose-500"
                      : usedPercent >= 75
                        ? "bg-amber-500"
                        : "bg-primary-600"
                  }`}
                  style={{ width: `${Math.max(usedPercent, 2)}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
                <Clock className="h-4 w-4 shrink-0 text-primary-500" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Resets At
                  </p>
                  <p className="text-xs font-bold text-slate-800">
                    {formatReset(quota.resetsAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
                <Gauge className="h-4 w-4 shrink-0 text-primary-500" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Rate Limit
                  </p>
                  <p className="text-xs font-bold text-slate-800">
                    {quota.requestsPerMinute} AI requests / minute
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Privacy Guarantees */}
      <Card className="p-6 space-y-4 shadow-xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold text-slate-900">
            How Your Data Is Protected
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <p className="text-xs font-bold text-slate-900">
              PII Auto-Redacted
            </p>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Emails, phone numbers, and links are stripped from your PDF before
              AI skill extraction.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-1.5">
            <CheckCircle2 className="h-4 w-4 text-primary-600" />
            <p className="text-xs font-bold text-slate-900">
              You Stay in Control
            </p>
            <p className="text-[11px] leading-relaxed text-slate-500">
              AI only suggests skills — nothing is ever saved to your profile
              until you confirm.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-1.5">
            <FileSearch className="h-4 w-4 text-primary-600" />
            <p className="text-xs font-bold text-slate-900">
              Minimal Match Context
            </p>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Job Fit explanations only see skill names, years of experience,
              and cities — never your resume.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};
