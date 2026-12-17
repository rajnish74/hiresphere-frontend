import React from "react";
import { AlertTriangle, Inbox, Loader2, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

/** Full-area spinner for route-level loading. */
export const PageLoader: React.FC<{ label?: string }> = ({ label }) => (
  <div
    role="status"
    aria-live="polite"
    className="flex min-h-[calc(100dvh-10rem)] w-full flex-col items-center justify-center gap-4 p-8 text-center"
  >
    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
      <div className="absolute inset-0 animate-spin rounded-full border-2 border-indigo-100 border-t-indigo-600" />
      <img src="/favicon.svg?v=2" alt="HireSphere" className="h-7 w-7" />
    </div>
    <p className="text-xs font-semibold text-slate-500">
      {label ?? "Loading HireSphere..."}
    </p>
  </div>
);

/** Placeholder rows shaped like a job card, so layout does not jump on load. */
export const JobCardSkeleton: React.FC = () => (
  <div className="animate-pulse space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
    <div className="flex items-start gap-4">
      <div className="h-12 w-12 rounded-xl bg-slate-200" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-1/2 rounded bg-slate-200" />
        <div className="h-3 w-1/3 rounded bg-slate-100" />
      </div>
    </div>
    <div className="flex gap-2">
      <div className="h-6 w-16 rounded-md bg-slate-100" />
      <div className="h-6 w-16 rounded-md bg-slate-100" />
      <div className="h-6 w-20 rounded-md bg-slate-100" />
    </div>
    <div className="h-px bg-slate-100" />
    <div className="flex items-center justify-between">
      <div className="h-5 w-28 rounded bg-slate-200" />
      <div className="h-9 w-28 rounded-lg bg-slate-200" />
    </div>
  </div>
);

export const ListSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <div className="space-y-4" aria-busy="true" aria-label="Loading">
    {Array.from({ length: count }, (_, i) => (
      <JobCardSkeleton key={i} />
    ))}
  </div>
);

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
}) => (
  <div className="space-y-3 rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-12 text-center">
    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-xs">
      {icon ?? <Inbox className="h-6 w-6" />}
    </div>
    <h3 className="text-sm font-bold text-slate-800">{title}</h3>
    {description && (
      <p className="mx-auto max-w-sm text-xs text-slate-500">{description}</p>
    )}
    {action && <div className="pt-1">{action}</div>}
  </div>
);

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  message = "We could not load this right now.",
  onRetry,
}) => (
  <div
    role="alert"
    className="space-y-3 rounded-3xl border border-red-100 bg-red-50/50 p-10 text-center"
  >
    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-red-500 shadow-xs">
      <AlertTriangle className="h-6 w-6" />
    </div>
    <h3 className="text-sm font-bold text-slate-800">Something went wrong</h3>
    <p className="mx-auto max-w-sm text-xs text-slate-500">{message}</p>
    {onRetry && (
      <Button
        variant="outline"
        size="sm"
        onClick={onRetry}
        className="cursor-pointer"
      >
        <RotateCw className="h-3.5 w-3.5" /> Try again
      </Button>
    )}
  </div>
);
