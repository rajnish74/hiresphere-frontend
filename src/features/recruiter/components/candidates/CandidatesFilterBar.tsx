import React from "react";
import { Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import type { JobSummaryResponse } from "../../types";

export const STAGE_OPTIONS = [
  { value: "ALL", label: "All Stages" },
  { value: "APPLIED", label: "New Applied" },
  { value: "SHORTLISTED", label: "Shortlisted" },
  { value: "INTERVIEW", label: "Interviewing" },
  { value: "OFFER", label: "Offer" },
  { value: "HIRED", label: "Hired" },
  { value: "REJECTED", label: "Declined" },
  { value: "WITHDRAWN", label: "Withdrawn" },
];

interface CandidatesFilterBarProps {
  searchTerm: string;
  onSearchChange: (val: string) => void;
  selectedJobId: string;
  onJobChange: (val: string) => void;
  selectedStage: string;
  onStageChange: (val: string) => void;
  jobs: JobSummaryResponse[];
  jobCounts: Record<number, number>;
}

export const CandidatesFilterBar: React.FC<CandidatesFilterBarProps> = ({
  searchTerm,
  onSearchChange,
  selectedJobId,
  onJobChange,
  selectedStage,
  onStageChange,
  jobs,
  jobCounts,
}) => {
  const jobOptions = [
    { value: "ALL", label: `All Job Openings (${jobs.length})` },
    ...jobs.map((j) => ({
      value: String(j.id),
      label: j.title,
      badge: String(jobCounts[j.id] ?? 0),
    })),
  ];

  return (
    <Card className="p-4 bg-white border-slate-200/90 shadow-2xs">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Input
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search candidate name or role..."
            className="h-10 text-xs pl-9 rounded-xl border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100 shadow-2xs"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <CustomDropdown
          value={selectedJobId}
          onChange={onJobChange}
          options={jobOptions}
          placeholder="All Job Openings"
        />

        <CustomDropdown
          value={selectedStage}
          onChange={onStageChange}
          options={STAGE_OPTIONS}
          placeholder="All Stages"
        />
      </div>
    </Card>
  );
};
