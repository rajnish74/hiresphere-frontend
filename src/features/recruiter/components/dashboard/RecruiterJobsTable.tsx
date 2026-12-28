import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { recruiterService } from "@/services/recruiterService";
import {
  Briefcase,
  MapPin,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Archive,
  Trash2,
  Edit,
  Play,
  RotateCcw,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import type { JobSummaryResponse, JobStatus } from "../../types";

interface RecruiterJobsTableProps {
  jobs: JobSummaryResponse[];
  onRefresh: () => void;
}

export const RecruiterJobsTable: React.FC<RecruiterJobsTableProps> = ({
  jobs,
  onRefresh,
}) => {
  const navigate = useNavigate();
  const [filterStatus, setFilterStatus] = useState<"ALL" | JobStatus>("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredJobs = jobs.filter((j) => {
    const matchesStatus = filterStatus === "ALL" || j.status === filterStatus;
    const matchesSearch =
      j.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (j.location &&
        j.location.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const handlePublish = async (id: number) => {
    try {
      await recruiterService.publishJob(id);
      toast.success("Job Published Live!", {
        description:
          "The role is now visible to all active candidates on HireSphere.",
      });
      onRefresh();
    } catch (err: any) {
      toast.error("Failed to Publish", {
        description:
          err.response?.data?.message || "Check company verification status.",
      });
    }
  };

  const handleClose = async (id: number) => {
    try {
      await recruiterService.closeJob(id);
      toast.info("Job Opening Closed", {
        description: "Applications for this role have been paused.",
      });
      onRefresh();
    } catch (err: any) {
      toast.error("Failed to Close", {
        description: err.response?.data?.message || "Please try again later.",
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    setIsDeleting(true);
    try {
      await recruiterService.deleteJob(deleteTargetId);
      toast.success("Opening Deleted");
      setDeleteTargetId(null);
      onRefresh();
    } catch (err: any) {
      toast.error("Failed to Delete", {
        description:
          err.response?.data?.message || "Role could not be removed.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusBadge = (status: JobStatus) => {
    switch (status) {
      case "PUBLISHED":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Live
          </span>
        );
      case "DRAFT":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
            <AlertCircle className="w-3 h-3 text-amber-600" /> Draft
          </span>
        );
      case "CLOSED":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
            <Archive className="w-3 h-3 text-slate-400" /> Closed
          </span>
        );
    }
  };

  return (
    <Card className="bg-white border-slate-200 shadow-xs overflow-hidden">
      {/* 1. Header & Controls */}
      <div className="p-5 sm:p-6 border-b border-slate-100 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Openings &amp; Hiring Pipelines
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your published roles, review applicants, and track candidate
            stages.
          </p>
        </div>

        {/* Filter Pills & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(["ALL", "PUBLISHED", "DRAFT", "CLOSED"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  filterStatus === st
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {st === "ALL"
                  ? "All Roles"
                  : st.charAt(0) + st.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by role title or city..."
              className="w-full h-8 pl-8 pr-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
      </div>

      {/* 2. Table */}
      {filteredJobs.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/70 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-100">
                <th className="py-3 px-6">Role &amp; Location</th>
                <th className="py-3 px-6">Arrangement</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6">ATS Pipeline</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-normal">
              {filteredJobs.map((job) => (
                <tr
                  key={job.id}
                  className="hover:bg-slate-50/60 transition-colors"
                >
                  <td className="py-4 px-6">
                    <div className="space-y-0.5">
                      <h4
                        onClick={() =>
                          navigate(`/recruiter/jobs/${job.id}/pipeline`)
                        }
                        className="font-bold text-slate-900 hover:text-primary-600 transition-colors cursor-pointer text-xs sm:text-sm"
                      >
                        {job.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 flex flex-wrap items-center gap-1.5">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{job.location || "Remote"}</span>
                        <span>•</span>
                        <span>
                          Posted {new Date(job.createdAt).toLocaleDateString()}
                        </span>
                        {job.expiresAt && (
                          <>
                            <span>•</span>
                            <span className="font-semibold text-amber-600">
                              Expires{" "}
                              {new Date(job.expiresAt).toLocaleDateString()}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                  </td>

                  <td className="py-4 px-6 text-slate-600 font-medium">
                    <span className="capitalize">
                      {job.jobType.toLowerCase().replace("_", " ")}
                    </span>
                    <span className="text-slate-400"> • </span>
                    <span className="capitalize">
                      {job.workMode.toLowerCase()}
                    </span>
                  </td>

                  <td className="py-4 px-6">
                    <div className="flex flex-col items-start gap-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {getStatusBadge(job.status)}
                        {job.hidden && (
                          <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                            Hidden by Admin
                          </span>
                        )}
                      </div>
                      {job.hidden && job.moderationReason && (
                        <p className="max-w-[220px] rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800">
                          Reason: {job.moderationReason}
                        </p>
                      )}
                    </div>
                  </td>

                  <td className="py-4 px-6">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        navigate(`/recruiter/jobs/${job.id}/pipeline`)
                      }
                      className="h-8 px-3 text-xs font-bold text-primary-700 bg-primary-50/70 border-primary-200 hover:bg-primary-100/70 rounded-xl cursor-pointer flex items-center gap-1.5"
                    >
                      <Briefcase className="w-3 h-3 text-primary-600" />
                      <span>View Pipeline</span>
                      <ArrowRight className="w-3 h-3" />
                    </Button>
                  </td>

                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {job.status === "DRAFT" && (
                        <button
                          type="button"
                          onClick={() => handlePublish(job.id)}
                          title="Publish this opening live"
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
                        >
                          <Play className="w-3 h-3" />
                          <span>Publish</span>
                        </button>
                      )}

                      {job.status === "PUBLISHED" && (
                        <button
                          type="button"
                          onClick={() => handleClose(job.id)}
                          title="Close opening to new applicants"
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700 hover:bg-amber-100 transition-colors cursor-pointer"
                        >
                          <Archive className="w-3 h-3" />
                          <span>Close</span>
                        </button>
                      )}

                      {job.status === "CLOSED" && (
                        <button
                          type="button"
                          onClick={() => handlePublish(job.id)}
                          title="Re-open & publish opening"
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Re-open</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/recruiter/jobs/${job.id}/edit`)
                        }
                        title="Edit opening details"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors cursor-pointer"
                      >
                        <Edit className="w-3 h-3" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTargetId(job.id)}
                        title="Permanently delete opening"
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-16 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 text-slate-400 flex items-center justify-center mx-auto">
            <Briefcase className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-slate-800">
              No matching openings found
            </h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Create your first software opening to start receiving pre-screened
              candidate applications.
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => navigate("/recruiter/jobs/new")}
            className="h-9 px-4 text-xs font-semibold rounded-xl cursor-pointer"
          >
            Post an Opening Now
          </Button>
        </div>
      )}

      <ConfirmationModal
        isOpen={Boolean(deleteTargetId)}
        title="Delete Job Opening?"
        description="Are you sure you want to permanently delete this opening? All associated active applications will be archived."
        confirmLabel="Yes, Delete Opening"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </Card>
  );
};
