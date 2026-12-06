import React from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  CustomDropdown,
  type DropdownOption,
} from "@/components/ui/CustomDropdown";
import { Search, FileSpreadsheet } from "lucide-react";
import type { ApplicationStatus } from "../../../types";

interface TriageToolbarProps {
  totalCount: number;
  filteredCount: number;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedJobTitle: string;
  onSelectJobTitle: (value: string) => void;
  uniqueJobTitles: string[];
  jobCounts: Record<string, number>;
  activeStatusTab: "ALL" | ApplicationStatus;
  onChangeStatusTab: (status: "ALL" | ApplicationStatus) => void;
  onExportCSV: () => void;
}

export const TriageToolbar: React.FC<TriageToolbarProps> = ({
  totalCount,
  filteredCount,
  searchTerm,
  onSearchChange,
  selectedJobTitle,
  onSelectJobTitle,
  uniqueJobTitles,
  jobCounts,
  activeStatusTab,
  onChangeStatusTab,
  onExportCSV,
}) => {
  const statusPills: { label: string; value: "ALL" | ApplicationStatus }[] = [
    { label: "All Candidates", value: "ALL" },
    { label: "New Applied", value: "APPLIED" },
    { label: "Shortlisted", value: "SHORTLISTED" },
    { label: "Interviewing", value: "INTERVIEW" },
    { label: "Hired", value: "HIRED" },
    { label: "Declined", value: "REJECTED" },
  ];

  const roleOptions: DropdownOption[] = [
    { value: "ALL", label: "All Roles", badge: String(totalCount) },
    ...uniqueJobTitles.map((title) => ({
      value: title,
      label: title,
      badge: String(jobCounts[title] || 0),
    })),
  ];

  return (
    <div className="p-4 sm:p-5 border-b border-slate-100 space-y-4">
      {/* Top Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Title and Counter Badge */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Candidate Triage Stream • Active Submissions
          </h3>
          <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-700 border border-primary-200/90 whitespace-nowrap">
            {filteredCount} {filteredCount === 1 ? "Candidate" : "Candidates"}
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          {/* Custom Styled Requisition Dropdown */}
          {uniqueJobTitles.length > 0 && (
            <CustomDropdown
              value={selectedJobTitle}
              onChange={onSelectJobTitle}
              options={roleOptions}
              size="sm"
              align="right"
              className="w-44 shrink-0"
              buttonClassName="h-9"
              menuWidthClass="w-60"
            />
          )}

          {/* Search Bar */}
          <div className="relative flex-1 sm:w-56 min-w-[160px]">
            <Input
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by name, role or skill..."
              className="h-9 text-xs pl-8 rounded-xl border-slate-200 bg-white focus:border-primary-600 focus:ring-4 focus:ring-primary-100 shadow-2xs"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* CSV Export Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={onExportCSV}
            className="h-9 px-3 text-xs font-bold text-slate-700 hover:text-primary-600 border-slate-200 hover:border-primary-200 bg-white rounded-xl cursor-pointer flex items-center gap-1.5 shrink-0 shadow-2xs"
            title="Export filtered candidates to CSV"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-primary-600 shrink-0" />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      {/* Bottom Row: Stage Filter Pills */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {statusPills.map((pill) => {
          const isActive = activeStatusTab === pill.value;
          return (
            <button
              key={pill.value}
              type="button"
              onClick={() => onChangeStatusTab(pill.value)}
              className={`px-3 py-1.5 rounded-xl text-xs transition-all cursor-pointer ${
                isActive
                  ? "bg-slate-900 text-white font-bold shadow-xs"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-semibold"
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
