import React from "react";
import { Search, MapPin } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface JobSearchHeaderProps {
  keyword: string;
  location: string;
  onKeywordChange: (val: string) => void;
  onLocationChange: (val: string) => void;
  activeQuickFilter: string;
  onQuickFilterChange: (filter: string) => void;
  onSearch: () => void;
}

const quickFilters = [
  "All Jobs",
  "Internships",
  "Remote",
  "Full time",
  "Part time",
  "Posted this week",
];

export const JobSearchHeader: React.FC<JobSearchHeaderProps> = ({
  keyword,
  location,
  onKeywordChange,
  onLocationChange,
  activeQuickFilter,
  onQuickFilterChange,
  onSearch,
}) => {
  return (
    <div className="space-y-4">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Find your next job
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Verified tech openings matching your career goals and skill profile.
        </p>
      </div>

      {/* 48px Spacious Search Card */}
      <Card className="p-3 shadow-xs">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearch();
          }}
          className="flex flex-col md:flex-row items-center gap-3"
        >
          {/* Keyword Search */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => onKeywordChange(e.target.value)}
              placeholder="Job title, skills (e.g. Java, React), or company"
              className="w-full h-12 pl-11 pr-4 bg-slate-50/80 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Location Search */}
          <div className="relative flex-1 w-full">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={location}
              onChange={(e) => onLocationChange(e.target.value)}
              placeholder="City, state, or 'Remote'"
              className="w-full h-12 pl-11 pr-4 bg-slate-50/80 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Search CTA */}
          <Button
            type="submit"
            size="md"
            className="w-full md:w-36 h-12 text-sm font-semibold rounded-xl shadow-xs shrink-0"
          >
            Search Jobs
          </Button>
        </form>

        {/* Quick Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-slate-100">
          <span className="text-xs font-semibold text-slate-400 mr-1">
            Quick filters:
          </span>
          {quickFilters.map((filter) => {
            const isActive = activeQuickFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => onQuickFilterChange(filter)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-primary-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
