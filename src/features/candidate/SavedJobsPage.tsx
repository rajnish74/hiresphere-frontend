import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookmarkX, Search, SearchX, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PageContainer } from "@/components/common/PageContainer";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState, ErrorState } from "@/components/common/states";
import { getErrorMessage } from "@/lib/errors";
import { plural } from "@/lib/format";
import { SavedJobCard } from "./components/SavedJobCard";
import {
  useRemoveSavedJob,
  useSavedJobs,
  type SavedJobItem,
} from "./hooks/useSavedJobs";

type Filter = "ALL" | "TO_APPLY" | "APPLIED" | "CLOSED";

const FILTERS: {
  key: Filter;
  label: string;
  test: (j: SavedJobItem) => boolean;
}[] = [
  { key: "ALL", label: "All", test: () => true },
  {
    key: "TO_APPLY",
    label: "Not applied yet",
    test: (j) => j.open && !j.applicationStatus,
  },
  {
    key: "APPLIED",
    label: "Applied",
    test: (j) => j.open && Boolean(j.applicationStatus),
  },
  { key: "CLOSED", label: "Closed", test: (j) => !j.open },
];

const CardSkeleton = () => (
  <div className="animate-pulse space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
    <div className="flex items-start gap-3.5">
      <div className="h-11 w-11 rounded-xl bg-slate-200" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-2/3 rounded bg-slate-200" />
        <div className="h-3 w-1/2 rounded bg-slate-100" />
      </div>
    </div>
    <div className="flex gap-2">
      <div className="h-6 w-16 rounded-md bg-slate-100" />
      <div className="h-6 w-16 rounded-md bg-slate-100" />
    </div>
    <div className="h-px bg-slate-100" />
    <div className="flex items-center justify-between">
      <div className="h-4 w-24 rounded bg-slate-200" />
      <div className="h-9 w-24 rounded-xl bg-slate-200" />
    </div>
  </div>
);

export const SavedJobsPage: React.FC = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");
  const [removingId, setRemovingId] = useState<number | null>(null);

  const { items, total, isLoading, isError, error, refetch } = useSavedJobs();
  const remove = useRemoveSavedJob();

  const q = query.trim().toLowerCase();
  const visible = items.filter((j) => {
    const f = FILTERS.find((x) => x.key === filter)!;
    return (
      f.test(j) &&
      (!q ||
        j.title.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q))
    );
  });
  const countOf = (key: Filter) =>
    items.filter(FILTERS.find((x) => x.key === key)!.test).length;

  const handleRemove = (job: SavedJobItem) => {
    setRemovingId(job.jobId);
    remove.mutate(
      { jobId: job.jobId, title: job.title },
      { onSettled: () => setRemovingId(null) },
    );
  };

  const resetFilters = () => {
    setQuery("");
    setFilter("ALL");
  };

  return (
    <PageContainer>
      <PageHeader
        title="Saved jobs"
        description={
          isLoading
            ? "Your bookmarked jobs."
            : `${plural(total, "job")} bookmarked. Apply when you are ready.`
        }
      />

      {(isLoading || items.length > 0) && (
        <div className="space-y-3">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by job title or company"
              aria-label="Search saved jobs"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-xs text-slate-800 placeholder:text-slate-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-0.5 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filter saved jobs"
            className="-mx-4 flex items-center gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
          >
            {FILTERS.map((f) => {
              const active = filter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(f.key)}
                  className={`flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? "border-primary-600 bg-primary-600 text-white shadow-xs"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  }`}
                >
                  {f.label}
                  <span
                    className={`rounded-full px-1.5 text-[10px] font-bold ${active ? "bg-primary-700 text-white" : "bg-slate-100 text-slate-500"}`}
                  >
                    {countOf(f.key)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          message={getErrorMessage(error)}
          onRetry={() => refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<BookmarkX className="h-6 w-6" />}
          title="No saved jobs yet"
          description="Tap the bookmark on any job to keep it here and apply when you are ready."
          action={
            <Button
              onClick={() => navigate("/jobs")}
              className="cursor-pointer"
            >
              Browse jobs
            </Button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<SearchX className="h-6 w-6" />}
          title="No saved jobs match"
          description={
            q
              ? `Nothing found for "${query.trim()}" in this view.`
              : "No saved jobs in this category."
          }
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={resetFilters}
              className="cursor-pointer"
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {visible.map((job) => (
            <SavedJobCard
              key={job.jobId}
              job={job}
              removing={removingId === job.jobId}
              onRemove={handleRemove}
            />
          ))}
        </div>
      )}
    </PageContainer>
  );
};
