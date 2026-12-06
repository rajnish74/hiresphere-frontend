import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  MapPin,
  RefreshCw,
  LayoutGrid,
  List,
  ClipboardCheck,
} from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { BlindModeToggle } from "@/features/recruiter/context/BlindModeContext";
import type { JobResponse } from "../../types";

interface Props {
  job: JobResponse | null;
  totalApplicants: number;
  viewMode: "BOARD" | "LIST";
  onChangeView: (mode: "BOARD" | "LIST") => void;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  isLoading: boolean;
  onRefresh: () => void;
  onOpenOaBuilder: () => void;
  onEditJob: () => void;
}

export const PipelineHeaderToolbar: React.FC<Props> = ({
  job,
  totalApplicants,
  viewMode,
  onChangeView,
  searchTerm,
  onSearchChange,
  isLoading,
  onRefresh,
  onOpenOaBuilder,
  onEditJob,
}) => {
  const jobTypeDisplay = job?.jobType
    ? job.jobType.toLowerCase().replace("_", " ")
    : "Full Time";

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs shrink-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <Link
          to="/recruiter/jobs"
          className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-600 hover:text-slate-900 transition-colors shadow-2xs shrink-0"
          title="Back to Openings"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight truncate max-w-md">
              {job?.title || "Candidate Pipeline"}
            </h1>
            {job?.status && (
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  job.status === "PUBLISHED"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-amber-50 text-amber-700 border-amber-200"
                }`}
              >
                {job.status}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3 text-slate-400" />
              {job?.location || "Remote"}
            </span>
            <span>•</span>
            <span className="capitalize">{jobTypeDisplay}</span>
            <span>•</span>
            <span className="font-semibold text-primary-600">
              {totalApplicants} Total Applicants
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <BlindModeToggle />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenOaBuilder}
          className="h-9 px-3 rounded-xl border-primary-200 bg-primary-50/50 text-primary-700 hover:bg-primary-100/70 text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
        >
          <ClipboardCheck className="w-3.5 h-3.5" />
          Round 1 OA
        </Button>

        <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200/80">
          <button
            type="button"
            onClick={() => onChangeView("BOARD")}
            className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              viewMode === "BOARD"
                ? "bg-white text-primary-600 shadow-2xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Board</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeView("LIST")}
            className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              viewMode === "LIST"
                ? "bg-white text-primary-600 shadow-2xs"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">List</span>
          </button>
        </div>

        <div className="relative w-full sm:w-48">
          <Input
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search candidate..."
            className="h-9 text-xs pl-8 pr-3 rounded-xl border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          title="Refresh Candidates"
          className="h-9 px-2.5 rounded-xl border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`}
          />
        </Button>

        <Button
          size="sm"
          onClick={onEditJob}
          className="h-9 px-3 text-xs font-bold rounded-xl cursor-pointer"
        >
          Edit Job
        </Button>
      </div>
    </div>
  );
};
