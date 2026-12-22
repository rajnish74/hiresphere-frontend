import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { RecruiterJobsTable } from "../components/dashboard/RecruiterJobsTable";
import { recruiterService } from "@/services/recruiterService";
import {
  PlusCircle,
  Loader2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Archive,
} from "lucide-react";
import type { JobSummaryResponse } from "../types";

export const ManageJobsPage: React.FC = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<JobSummaryResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchJobs = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await recruiterService.listJobs(undefined, 0, 100);
      if (res?.data?.content) {
        setJobs(res.data.content);
      }
    } catch {
      // Ignore
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
    const onRealtime = () => {
      void fetchJobs();
    };
    window.addEventListener("hiresphere:realtime-sync", onRealtime);
    return () => {
      window.removeEventListener("hiresphere:realtime-sync", onRealtime);
    };
  }, [fetchJobs]);

  const publishedCount = jobs.filter((j) => j.status === "PUBLISHED").length;
  const draftCount = jobs.filter((j) => j.status === "DRAFT").length;
  const closedCount = jobs.filter((j) => j.status === "CLOSED").length;

  if (isLoading && jobs.length === 0) {
    return (
      <div className="p-20 text-center space-y-3">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin mx-auto" />
        <p className="text-xs text-slate-400 font-semibold">
          Loading company job openings...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-20">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Job Postings & Pipelines
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Create, publish, edit, and track status for all engineering openings
            at your organization.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchJobs}
            title="Refresh Openings"
            className="h-10 px-3 rounded-xl border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`}
            />
          </Button>

          <Button
            size="sm"
            onClick={() => navigate("/recruiter/jobs/new")}
            className="h-10 px-4 text-xs font-bold rounded-xl cursor-pointer shadow-md shadow-primary-600/10 flex items-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Opening</span>
          </Button>
        </div>
      </div>

      {/* 2. Quick Job Breakdown Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Total Openings
          </span>
          <span className="text-xl font-black text-slate-900">
            {jobs.length}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-1">
          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Live & Published
          </span>
          <span className="text-xl font-black text-emerald-700">
            {publishedCount}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-1">
          <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> Draft Openings
          </span>
          <span className="text-xl font-black text-amber-700">
            {draftCount}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Archive className="w-3 h-3" /> Closed / Paused
          </span>
          <span className="text-xl font-black text-slate-500">
            {closedCount}
          </span>
        </div>
      </div>

      {/* 3. Dedicated Jobs Table */}
      <RecruiterJobsTable jobs={jobs} onRefresh={fetchJobs} />
    </div>
  );
};
