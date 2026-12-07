import React, { useMemo, useState } from "react";
import {
  Calendar,
  Search,
  Loader2,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";
import {
  useAllRecruiterInterviews,
  useCancelAnyInterview,
} from "@/features/interviews/hooks/useInterviewSchedule";
import { RecruiterInterviewCard } from "@/features/interviews/components/RecruiterInterviewCard";
import type { InterviewStatus } from "@/types/interviewSchedule";

type FilterTab = "ALL" | InterviewStatus;

const TABS: Array<{ key: FilterTab; label: string }> = [
  { key: "ALL", label: "All" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "PROPOSED", label: "Awaiting Candidate" },
  { key: "COMPLETED", label: "Completed" },
  { key: "CANCELLED", label: "Cancelled" },
];

export const RecruiterInterviewsPage: React.FC = () => {
  const { data: interviews = [], isLoading } = useAllRecruiterInterviews();
  const cancelMutation = useCancelAnyInterview();

  const [tab, setTab] = useState<FilterTab>("ALL");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    let confirmed = 0;
    let proposed = 0;
    let cancelled = 0;
    for (const iv of interviews) {
      if (iv.status === "CONFIRMED") confirmed++;
      else if (iv.status === "PROPOSED") proposed++;
      else if (iv.status === "CANCELLED") cancelled++;
    }
    return { total: interviews.length, confirmed, proposed, cancelled };
  }, [interviews]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return interviews.filter((iv) => {
      if (tab !== "ALL" && iv.status !== tab) return false;
      if (!q) return true;
      return (
        iv.candidateName.toLowerCase().includes(q) ||
        iv.jobTitle.toLowerCase().includes(q) ||
        iv.roundTitle.toLowerCase().includes(q)
      );
    });
  }, [interviews, tab, query]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">Interviews</h1>
        <p className="text-xs text-slate-500 mt-1">
          Track proposed time slots, confirmed rounds, meeting links, and .ics
          calendar invites across all jobs.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Total Rounds</span>
            <Calendar className="w-4 h-4 text-primary-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {counts.total}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Confirmed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-700 mt-2">
            {counts.confirmed}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Awaiting Pick</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-amber-700 mt-2">
            {counts.proposed}
          </p>
        </div>

        {/* Cancelled KPI - Red Accent */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Cancelled</span>
            <XCircle className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-bold text-rose-700 mt-2">
            {counts.cancelled}
          </p>
        </div>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                tab === t.key
                  ? "bg-slate-900 text-white shadow-2xs"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search candidate, job, or round..."
            className="w-full h-9 pl-8 pr-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16 text-xs text-slate-400 gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-primary-600" />
          Loading scheduled interviews...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center space-y-2">
          <Calendar className="w-8 h-8 mx-auto text-slate-300" />
          <p className="text-sm font-bold text-slate-800">
            No interviews match this filter
          </p>
          <p className="text-xs text-slate-500">
            Open any candidate in your pipeline and use the
            &ldquo;Schedule&rdquo; tab to propose interview slots.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((iv) => (
            <div key={iv.id} className="space-y-1.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-bold text-slate-800">
                  {iv.candidateName}
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  {iv.jobTitle}
                </span>
              </div>
              <RecruiterInterviewCard
                interview={iv}
                isCancelling={cancelMutation.isPending}
                onCancel={(id) => cancelMutation.mutate(id)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
