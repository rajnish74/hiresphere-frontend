import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  SearchX,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { JobSearchHeader } from "./components/JobSearchHeader";
import { JobFilterSidebar } from "./components/JobFilterSidebar";
import {
  ActiveFilterChips,
  type FilterChip,
} from "./components/ActiveFilterChips";
import { MobileFilterDrawer } from "./components/MobileFilterDrawer";
import { JobAlertsModal } from "./components/JobAlertsModal";
import { JobCard } from "@/components/job/JobCard";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import { Button } from "@/components/ui/Button";
import {
  EmptyState,
  ErrorState,
  ListSkeleton,
} from "@/components/common/states";
import { useAuth } from "@/context/AuthContext";
import { UnlockMatchBanner } from "@/features/ai/components/UnlockMatchBanner";
import { useDebounce } from "@/hooks/useDebounce";
import { getErrorMessage } from "@/lib/errors";
import { humanizeEnum, plural } from "@/lib/format";
import {
  DEFAULT_QUICK,
  PAGE_SIZE,
  parseFilters,
  serializeFilters,
  toSearchParams,
  type JobFilters,
} from "./filters";
import { useJobSearch } from "./hooks/useJobSearch";
import { useSaveJob } from "./hooks/useSaveJob";
import type { JobSortOption } from "@/types/job";
import { SemanticJobSearchBox } from "./components/SemanticJobSearchBox";
import { jobAlertService } from "@/services/jobAlertService";

const SORT_OPTIONS = [
  {
    value: "NEWEST",
    label: "Newest first",
    sublabel: "Recently posted openings",
  },
  {
    value: "SALARY_HIGH",
    label: "Highest salary",
    sublabel: "Top compensation packages",
  },
  {
    value: "EXPIRING_SOON",
    label: "Expiring soon",
    sublabel: "Closing in few days",
  },
];

export const JobListingPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [urlParams, setUrlParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);

  const { data: jobAlerts = [] } = useQuery({
    queryKey: ["candidate", "job-alerts"],
    queryFn: jobAlertService.list,
    enabled: user?.role === "CANDIDATE",
  });

  const activeAlertsCount = jobAlerts.filter((a) => a.active).length;

  // The URL is the single source of truth: shareable, back-button friendly.
  const filters = parseFilters(urlParams);
  const update = (patch: Partial<JobFilters>, resetPage = true) =>
    setUrlParams(
      serializeFilters({
        ...filters,
        ...patch,
        page: resetPage ? 0 : (patch.page ?? filters.page),
      }),
      { replace: true },
    );

  // Typing is local + debounced so we do not hit the API on every keystroke.
  const [keyword, setKeyword] = useState(filters.q);
  const [location, setLocation] = useState(filters.location);
  const debouncedKeyword = useDebounce(keyword);
  const debouncedLocation = useDebounce(location);

  useEffect(() => {
    if (
      debouncedKeyword !== filters.q ||
      debouncedLocation !== filters.location
    ) {
      update({ q: debouncedKeyword, location: debouncedLocation });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedKeyword, debouncedLocation]);

  const {
    items,
    totalElements,
    totalPages,
    facets,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useJobSearch(toSearchParams(filters));
  const saveJob = useSaveJob();

  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const handleClearAll = () => {
    setKeyword("");
    setLocation("");
    setUrlParams({}, { replace: true });
    toast.info("All filters reset");
  };

  const handleSaveToggle = (id: number) => {
    if (!isAuthenticated) {
      toast.info("Sign in to save jobs");
      navigate(
        `/login?redirect=${encodeURIComponent("/jobs" + window.location.search)}`,
      );
      return;
    }
    const job = items.find((j) => j.id === id);
    saveJob.mutate({ jobId: id, save: !job?.isSaved });
  };

  // ---- active filter chips ----
  const chips: FilterChip[] = [];
  if (filters.q)
    chips.push({
      key: "q",
      label: `"${filters.q}"`,
      onRemove: () => {
        setKeyword("");
        update({ q: "" });
      },
    });
  if (filters.location)
    chips.push({
      key: "loc",
      label: filters.location,
      onRemove: () => {
        setLocation("");
        update({ location: "" });
      },
    });
  filters.jobTypes.forEach((t) =>
    chips.push({
      key: `jt-${t}`,
      label: humanizeEnum(t),
      onRemove: () =>
        update({ jobTypes: filters.jobTypes.filter((x) => x !== t) }),
    }),
  );
  filters.workModes.forEach((m) =>
    chips.push({
      key: `wm-${m}`,
      label: humanizeEnum(m),
      onRemove: () =>
        update({ workModes: filters.workModes.filter((x) => x !== m) }),
    }),
  );
  if (filters.experience !== "ALL")
    chips.push({
      key: "exp",
      label: `${humanizeEnum(filters.experience)} level`,
      onRemove: () => update({ experience: "ALL" }),
    });
  if (filters.minSalary > 0)
    chips.push({
      key: "sal",
      label: `₹${filters.minSalary / 100000}L+`,
      onRemove: () => update({ minSalary: 0 }),
    });
  if (filters.quick !== DEFAULT_QUICK)
    chips.push({
      key: "quick",
      label: filters.quick,
      onRemove: () => update({ quick: DEFAULT_QUICK }),
    });
  if (filters.companyId)
    chips.push({
      key: "co",
      label: "Selected company",
      onRemove: () => update({ companyId: undefined }),
    });

  const filterPanel = (
    <JobFilterSidebar
      selectedJobTypes={filters.jobTypes}
      onJobTypeChange={(t) => update({ jobTypes: toggle(filters.jobTypes, t) })}
      selectedWorkModes={filters.workModes}
      onWorkModeChange={(m) =>
        update({ workModes: toggle(filters.workModes, m) })
      }
      selectedExperience={filters.experience}
      onExperienceChange={(experience) => update({ experience })}
      minSalary={filters.minSalary}
      onMinSalaryChange={(minSalary) => update({ minSalary })}
      onClear={handleClearAll}
      facetCounts={
        facets
          ? {
              jobTypes: facets.jobType as Record<string, number>,
              workModes: facets.workMode as Record<string, number>,
            }
          : undefined
      }
    />
  );

  const from = totalElements === 0 ? 0 : filters.page * PAGE_SIZE + 1;
  const to = Math.min((filters.page + 1) * PAGE_SIZE, totalElements);

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12">
      <JobSearchHeader
        keyword={keyword}
        location={location}
        onKeywordChange={setKeyword}
        onLocationChange={setLocation}
        activeQuickFilter={filters.quick}
        onQuickFilterChange={(quick) => update({ quick })}
        onSearch={() => update({ q: keyword, location })}
      />

      <SemanticJobSearchBox />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-4">
        {/* Desktop: sidebar. Phones use the bottom-sheet drawer below. */}
        <div className="hidden lg:block">{filterPanel}</div>

        <div className="space-y-4 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p
              className="text-sm font-semibold text-slate-700"
              aria-live="polite"
            >
              {isLoading ? (
                "Searching..."
              ) : (
                <>
                  <span className="font-extrabold text-primary-600">
                    {plural(totalElements, "verified job")}
                  </span>
                  {totalElements > 0 && (
                    <span className="font-medium text-slate-400">
                      {" "}
                      · showing {from}-{to}
                    </span>
                  )}
                </>
              )}
            </p>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFiltersOpen(true)}
                className="relative h-9 cursor-pointer gap-1.5 rounded-lg px-3 text-xs font-semibold lg:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" /> Filters
                {chips.length > 0 && (
                  <span className="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary-600 px-1 text-[10px] font-bold text-white">
                    {chips.length}
                  </span>
                )}
              </Button>

              <span className="hidden text-xs font-medium text-slate-400 sm:inline">
                Sort by:
              </span>
              <CustomDropdown
                value={filters.sort}
                onChange={(val) => update({ sort: val as JobSortOption })}
                options={SORT_OPTIONS}
                align="right"
                size="sm"
                buttonClassName="h-9 px-3 min-w-[140px]"
                menuWidthClass="w-56"
              />

              {user?.role === "CANDIDATE" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAlertsOpen(true)}
                  className="h-10 gap-1.5 rounded-xl border-slate-200 px-3.5 text-xs font-bold text-slate-700 hover:border-primary-200 hover:text-primary-700 cursor-pointer"
                >
                  <Bell className="h-3.5 w-3.5 text-primary-600" />
                  <span>Job Alerts</span>
                  {activeAlertsCount > 0 && (
                    <span className="ml-0.5 rounded-full bg-primary-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {activeAlertsCount}
                    </span>
                  )}
                </Button>
              )}
            </div>
          </div>

          <ActiveFilterChips chips={chips} onClearAll={handleClearAll} />

          <UnlockMatchBanner
            visible={
              !isLoading &&
              isAuthenticated &&
              user?.role === "CANDIDATE" &&
              items.length > 0 &&
              items.some((j) => (j.skills?.length ?? 0) > 0) &&
              items.every((j) => j.matchScore == null)
            }
          />

          {isLoading ? (
            <ListSkeleton count={4} />
          ) : isError ? (
            <ErrorState
              message={getErrorMessage(error)}
              onRetry={() => refetch()}
            />
          ) : items.length === 0 ? (
            <EmptyState
              icon={<SearchX className="h-6 w-6" />}
              title="No matching verified jobs"
              description="Try loosening your filters or clearing keywords to see all open roles."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearAll}
                  className="cursor-pointer"
                >
                  Clear all filters
                </Button>
              }
            />
          ) : (
            <div
              className={`space-y-4 transition-opacity ${isFetching ? "opacity-60" : ""}`}
            >
              {items.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onSaveToggle={handleSaveToggle}
                />
              ))}

              {totalPages > 1 && (
                <nav
                  className="flex items-center justify-between pt-2"
                  aria-label="Pagination"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={filters.page === 0}
                    onClick={() => update({ page: filters.page - 1 }, false)}
                    className="cursor-pointer disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Previous
                  </Button>
                  <span className="text-xs font-semibold text-slate-500">
                    Page {filters.page + 1} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={filters.page + 1 >= totalPages}
                    onClick={() => update({ page: filters.page + 1 }, false)}
                    className="cursor-pointer disabled:opacity-40"
                  >
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </nav>
              )}
            </div>
          )}
        </div>
      </div>

      <MobileFilterDrawer
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        resultsLabel={
          isLoading ? "Show results" : `Show ${plural(totalElements, "job")}`
        }
      >
        {filterPanel}
      </MobileFilterDrawer>

      <JobAlertsModal open={alertsOpen} onClose={() => setAlertsOpen(false)} />
    </div>
  );
};
