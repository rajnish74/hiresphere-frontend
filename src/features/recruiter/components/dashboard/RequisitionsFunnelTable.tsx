import React from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  MapPin,
  ArrowRight,
  ChevronRight,
  PlusCircle,
} from "lucide-react";
import type { JobSummaryResponse } from "../../types";
import type { EnrichedApplication } from "./CompanyApplicationsTable";

interface RequisitionsFunnelTableProps {
  jobs: JobSummaryResponse[];
  applications: EnrichedApplication[];
}

export const RequisitionsFunnelTable: React.FC<
  RequisitionsFunnelTableProps
> = ({ jobs, applications }) => {
  const navigate = useNavigate();

  const getJobFunnel = (jobId: number) => {
    const jobApps = applications.filter((a) => a.jobId === jobId);
    const applied = jobApps.filter((a) => a.status === "APPLIED").length;
    const shortlisted = jobApps.filter(
      (a) => a.status === "SHORTLISTED",
    ).length;
    const interview = jobApps.filter((a) => a.status === "INTERVIEW").length;
    const hired = jobApps.filter(
      (a) => a.status === "HIRED" || a.status === "OFFER",
    ).length;
    const total = jobApps.length;

    return { applied, shortlisted, interview, hired, total };
  };

  const activeJobs = jobs.filter((j) => j.status === "PUBLISHED");

  // Empty state if no published jobs exist yet
  if (activeJobs.length === 0) {
    return (
      <Card className="bg-white border-slate-200/90 shadow-xs overflow-hidden p-6 sm:p-8 text-center">
        <div className="max-w-md mx-auto space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-primary-50 border border-primary-100 flex items-center justify-center mx-auto text-primary-600">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Live Requisition Funnels • Pipeline Velocity
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              No active job openings found yet. Once you publish a job opening,
              its live applicant funnel (Applied &rarr; Screening &rarr;
              Interview &rarr; Hired) will track stage progression here.
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => navigate("/recruiter/jobs/new")}
            className="cursor-pointer bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs inline-flex items-center gap-1.5"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Create New Job Opening</span>
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="bg-white border-slate-200/90 shadow-xs overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-primary-600" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Live Requisition Funnels • Pipeline Velocity
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Stage distribution of applicants across currently published
            engineering roles.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/recruiter/jobs")}
          className="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1 cursor-pointer"
        >
          <span>All Openings ({jobs.length})</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
            <tr>
              <th className="py-3 px-5">Role & Requisition</th>
              <th className="py-3 px-4 text-center">Applied</th>
              <th className="py-3 px-4 text-center">Screening</th>
              <th className="py-3 px-4 text-center">Interview</th>
              <th className="py-3 px-4 text-center">Hired</th>
              <th className="py-3 px-5">Funnel Velocity</th>
              <th className="py-3 px-5 text-right">Kanban ATS</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {activeJobs.map((job) => {
              const funnel = getJobFunnel(job.id);
              const maxFunnel = Math.max(1, funnel.total);
              const progressPct = Math.min(
                100,
                Math.round(
                  ((funnel.shortlisted + funnel.interview + funnel.hired) /
                    maxFunnel) *
                    100,
                ),
              );

              return (
                <tr
                  key={job.id}
                  onClick={() => navigate(`/recruiter/jobs/${job.id}/pipeline`)}
                  className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                >
                  <td className="py-3.5 px-5">
                    <div>
                      <h4 className="font-bold text-slate-900 group-hover:text-primary-600 transition-colors truncate max-w-[220px]">
                        {job.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">
                          {job.location || "Remote"}
                        </span>
                        <span>•</span>
                        <span className="capitalize">
                          {job.jobType.toLowerCase().replace("_", " ")}
                        </span>
                      </p>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <span className="font-mono font-bold text-slate-800 text-xs px-2 py-0.5 rounded-md bg-slate-100">
                      {funnel.applied}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <span className="font-mono font-bold text-amber-700 text-xs px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200">
                      {funnel.shortlisted}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <span className="font-mono font-bold text-violet-700 text-xs px-2 py-0.5 rounded-md bg-violet-50 border border-violet-200">
                      {funnel.interview}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <span className="font-mono font-bold text-emerald-700 text-xs px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200">
                      {funnel.hired}
                    </span>
                  </td>

                  <td className="py-3.5 px-5">
                    <div className="space-y-1 w-36">
                      <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                        <span>{funnel.total} Total</span>
                        <span className="text-primary-600">
                          {progressPct}% qualified
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
                        <div
                          style={{
                            width: `${(funnel.hired / maxFunnel) * 100}%`,
                          }}
                          className="bg-emerald-500 h-full"
                          title="Hired"
                        />
                        <div
                          style={{
                            width: `${(funnel.interview / maxFunnel) * 100}%`,
                          }}
                          className="bg-violet-500 h-full"
                          title="Interview"
                        />
                        <div
                          style={{
                            width: `${(funnel.shortlisted / maxFunnel) * 100}%`,
                          }}
                          className="bg-amber-400 h-full"
                          title="Shortlisted"
                        />
                        <div
                          style={{
                            width: `${(funnel.applied / maxFunnel) * 100}%`,
                          }}
                          className="bg-primary-300 h-full"
                          title="Applied"
                        />
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-5 text-right">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 px-2.5 text-xs font-bold text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg cursor-pointer flex items-center gap-1 ml-auto"
                    >
                      <span>Pipeline</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
