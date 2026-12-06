import React from "react";
import { Search, X } from "lucide-react";
import { FILTER_TABS, type StatusFilter } from "../types";

interface Props {
  active: StatusFilter;
  onChange: (s: StatusFilter) => void;
  counts: Record<string, number>;
  search: string;
  onSearchChange: (q: string) => void;
}

export const ApplicationFilters: React.FC<Props> = ({
  active,
  onChange,
  counts,
  search,
  onSearchChange,
}) => (
  <div className="space-y-3">
    <div className="relative max-w-md">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search by job title or company"
        aria-label="Search applications"
        className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-xs text-slate-800 placeholder:text-slate-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary-500"
      />
      {search && (
        <button
          type="button"
          onClick={() => onSearchChange("")}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-0.5 text-slate-400 hover:text-slate-700"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>

    {/* Scrolls sideways on phones instead of wrapping into three rows */}
    <div
      role="tablist"
      aria-label="Filter by status"
      className="-mx-4 flex items-center gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
    >
      {FILTER_TABS.map((t) => {
        const isActive = active === t.key;
        const count = counts[t.key] ?? 0;
        return (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(t.key)}
            className={`flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
              isActive
                ? "border-primary-600 bg-primary-600 text-white shadow-xs"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
            } ${!isActive && count === 0 && t.key !== "ALL" ? "opacity-60" : ""}`}
          >
            {t.label}
            <span
              className={`rounded-full px-1.5 text-[10px] font-bold ${isActive ? "bg-primary-700 text-white" : "bg-slate-100 text-slate-500"}`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  </div>
);
