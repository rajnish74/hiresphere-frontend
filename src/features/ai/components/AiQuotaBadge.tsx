import React from "react";
import { Sparkles, AlertTriangle } from "lucide-react";
import { useAiQuota } from "../hooks/useCandidateAi";

interface AiQuotaBadgeProps {
  enabled?: boolean;
  className?: string;
}

function formatTokens(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}k`;
  return String(count);
}

function formatResetTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "midnight UTC";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export const AiQuotaBadge: React.FC<AiQuotaBadgeProps> = ({
  enabled = true,
  className = "",
}) => {
  const { data: quota, isLoading, isError } = useAiQuota(enabled);

  if (!enabled || isError) return null;

  if (isLoading) {
    return (
      <span
        className={`inline-flex h-6 w-28 animate-pulse rounded-full bg-slate-100 ${className}`}
        aria-hidden="true"
      />
    );
  }

  if (!quota || quota.dailyTokenLimit <= 0) return null;

  const percentLeft = Math.max(
    0,
    Math.min(100, Math.round((quota.remaining / quota.dailyTokenLimit) * 100)),
  );
  const isExhausted = quota.remaining <= 0;
  const isLow = !isExhausted && percentLeft <= 20;

  const toneClasses = isExhausted
    ? "bg-rose-50 text-rose-700 border-rose-200"
    : isLow
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : "bg-primary-50 text-primary-700 border-primary-200/80";

  const barClasses = isExhausted
    ? "bg-rose-500"
    : isLow
      ? "bg-amber-500"
      : "bg-primary-600";

  const resetLabel = formatResetTime(quota.resetsAt);
  const tooltip = `${quota.remaining.toLocaleString()} of ${quota.dailyTokenLimit.toLocaleString()} daily AI tokens remaining • Resets at ${resetLabel} (${quota.requestsPerMinute}/min limit)`;

  return (
    <span
      title={tooltip}
      className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] font-medium ${toneClasses} ${className}`}
    >
      {isExhausted || isLow ? (
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <Sparkles className="h-3.5 w-3.5 shrink-0" />
      )}

      <span className="whitespace-nowrap">
        {isExhausted
          ? `AI limit reached · resets ${resetLabel}`
          : `${formatTokens(quota.remaining)} AI tokens left`}
      </span>

      {!isExhausted && (
        <span
          className="hidden h-1.5 w-10 overflow-hidden rounded-full bg-white/70 sm:inline-block"
          aria-hidden="true"
        >
          <span
            className={`block h-full rounded-full transition-all duration-300 ${barClasses}`}
            style={{ width: `${percentLeft}%` }}
          />
        </span>
      )}
    </span>
  );
};
