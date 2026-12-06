import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Inbox, Search, SearchX } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PageContainer } from "@/components/common/PageContainer";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState, ErrorState } from "@/components/common/states";
import { useDebounce } from "@/hooks/useDebounce";
import { getErrorMessage } from "@/lib/errors";
import {
  useApplicationCounts,
  useMyApplications,
} from "./applications/hooks/useApplications";
import { parseStatusFilter, type StatusFilter } from "./applications/types";
import { ApplicationFilters } from "./applications/components/ApplicationFilters";
import { ApplicationList } from "./applications/components/ApplicationList";
import { ApplicationDrawer } from "./applications/components/ApplicationDrawer";

const RowSkeleton = () => (
  <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white">
    {[0, 1, 2, 3].map((i) => (
      <div
        key={i}
        className="flex animate-pulse items-center gap-3.5 px-5 py-4"
      >
        <div className="h-10 w-10 rounded-xl bg-slate-200" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 w-1/3 rounded bg-slate-200" />
          <div className="h-3 w-1/4 rounded bg-slate-100" />
        </div>
        <div className="h-6 w-24 rounded-full bg-slate-100" />
      </div>
    ))}
  </div>
);

export const MyApplicationsPage: React.FC = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  // The URL is the state: filters survive reload and the back button closes the drawer.
  const status = parseStatusFilter(params.get("status"));
  const q = params.get("q") ?? "";
  const page = Math.max(0, Number(params.get("page")) || 0);
  const openId = Number(params.get("open")) || null;

  const setParam = (patch: Record<string, string | null>, replace = true) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) =>
      v ? next.set(k, v) : next.delete(k),
    );
    setParams(next, { replace });
  };

  const [search, setSearch] = useState(q);
  const debounced = useDebounce(search);
  useEffect(() => {
    if (debounced.trim() !== q)
      setParam({ q: debounced.trim() || null, page: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const list = useMyApplications({ status, q, page });
  const countsQuery = useApplicationCounts();

  const counts: Record<string, number> = {
    ALL: countsQuery.data?.total ?? 0,
    ...(countsQuery.data?.byStatus ?? {}),
  };

  const data = list.data;
  const hasFilters = status !== "ALL" || q !== "";
  const clearFilters = () => {
    setSearch("");
    setParams({}, { replace: true });
  };

  return (
    <PageContainer>
      <PageHeader
        title="My applications"
        description="Track every application and see exactly where it stands."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/jobs")}
            className="h-10 cursor-pointer rounded-xl px-4 text-xs font-semibold"
          >
            <Search className="mr-1.5 h-3.5 w-3.5" /> Find jobs
          </Button>
        }
      />

      <ApplicationFilters
        active={status}
        onChange={(s: StatusFilter) =>
          setParam({ status: s === "ALL" ? null : s, page: null })
        }
        counts={counts}
        search={search}
        onSearchChange={setSearch}
      />

      {list.isLoading ? (
        <RowSkeleton />
      ) : list.isError ? (
        <ErrorState
          message={getErrorMessage(list.error)}
          onRetry={() => list.refetch()}
        />
      ) : !data || data.content.length === 0 ? (
        hasFilters ? (
          <EmptyState
            icon={<SearchX className="h-6 w-6" />}
            title="No applications match"
            description={
              q
                ? `Nothing found for "${q}" in this view.`
                : "You have no applications with this status."
            }
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={clearFilters}
                className="cursor-pointer"
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={<Inbox className="h-6 w-6" />}
            title="You have not applied to any job yet"
            description="Applications you submit will appear here with their live status."
            action={
              <Button
                onClick={() => navigate("/jobs")}
                className="cursor-pointer"
              >
                Browse jobs
              </Button>
            }
          />
        )
      ) : (
        <ApplicationList
          items={data.content}
          total={data.totalElements}
          page={data.page}
          totalPages={data.totalPages}
          isFetching={list.isFetching}
          onOpen={(id) => setParam({ open: String(id) }, false)}
          onPage={(p) => setParam({ page: p > 0 ? String(p) : null })}
        />
      )}

      <ApplicationDrawer id={openId} onClose={() => setParam({ open: null })} />
    </PageContainer>
  );
};
