import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, BellOff, Loader2, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import {
  jobAlertService,
  type CreateJobAlertPayload,
} from "@/services/jobAlertService";
import { getErrorMessage } from "@/lib/errors";

interface JobAlertsModalProps {
  open: boolean;
  onClose: () => void;
  defaultKeywords?: string;
  defaultLocation?: string;
}

const WORK_MODES = [
  { value: "", label: "Any" },
  { value: "REMOTE", label: "Remote" },
  { value: "HYBRID", label: "Hybrid" },
  { value: "ONSITE", label: "On-site" },
];

export const JobAlertsModal: React.FC<JobAlertsModalProps> = ({
  open,
  onClose,
  defaultKeywords = "",
  defaultLocation = "",
}) => {
  const queryClient = useQueryClient();
  const [alertName, setAlertName] = useState("");
  const [keywords, setKeywords] = useState(defaultKeywords);
  const [location, setLocation] = useState(defaultLocation);
  const [workMode, setWorkMode] = useState("");
  const [minLpa, setMinLpa] = useState("");
  const [emailEnabled, setEmailEnabled] = useState(true);

  const queryKey = ["candidate", "job-alerts"];

  const { data: alerts = [], isLoading } = useQuery({
    queryKey,
    queryFn: jobAlertService.list,
    enabled: open,
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateJobAlertPayload) =>
      jobAlertService.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
      toast.success(
        "Job alert saved! You'll be notified when matching roles go live.",
      );
      setAlertName("");
      setKeywords("");
      setLocation("");
      setWorkMode("");
      setMinLpa("");
    },
    onError: (err) => toast.error(getErrorMessage(err, "Could not save alert")),
  });

  const toggleMutation = useMutation({
    mutationFn: (id: number) => jobAlertService.toggle(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not update alert")),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => jobAlertService.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
      toast.info("Job alert deleted");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not delete alert")),
  });

  if (!open) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertName.trim()) {
      toast.error("Give your alert a short name");
      return;
    }
    const lpaNum = Number(minLpa);
    createMutation.mutate({
      alertName: alertName.trim(),
      keywords: keywords.trim() || undefined,
      location: location.trim() || undefined,
      workMode: workMode || undefined,
      minSalaryAnnual:
        minLpa.trim() && !Number.isNaN(lpaNum) && lpaNum > 0
          ? lpaNum * 100_000
          : undefined,
      emailEnabled,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
              <Bell className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                Saved Job Alerts
              </h2>
              <p className="text-xs text-slate-500">
                Get instant in-app &amp; email alerts when matching jobs are
                published.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Create Alert Form */}
          <form
            onSubmit={handleCreate}
            className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
          >
            <p className="text-xs font-bold text-slate-800">Create New Alert</p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                required
                value={alertName}
                onChange={(e) => setAlertName(e.target.value)}
                placeholder="Alert name (e.g. Java Backend)"
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-primary-500"
              />
              <input
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="Keywords (e.g. Java, Spring Boot)"
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-primary-500"
              />
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City / Location (e.g. Bengaluru)"
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-primary-500"
              />
              <input
                type="number"
                min={0}
                step="0.5"
                value={minLpa}
                onChange={(e) => setMinLpa(e.target.value)}
                placeholder="Min CTC in LPA (e.g. 10)"
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-primary-500"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1.5">
                {WORK_MODES.map((m) => (
                  <button
                    key={m.value || "ANY"}
                    type="button"
                    onClick={() => setWorkMode(m.value)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                      workMode === m.value
                        ? "border-primary-600 bg-primary-600 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-600">
                <input
                  type="checkbox"
                  checked={emailEnabled}
                  onChange={(e) => setEmailEnabled(e.target.checked)}
                  className="rounded border-slate-300 text-primary-600"
                />
                Email alerts
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-xs font-bold text-white hover:bg-primary-700 disabled:opacity-60"
              >
                {createMutation.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                Save Alert
              </button>
            </div>
          </form>

          {/* Saved Alerts List */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Your Alerts ({alerts.length}/10)
            </h3>

            {isLoading ? (
              <div className="flex items-center justify-center py-8 text-xs text-slate-400">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-primary-600" />
                Loading alerts...
              </div>
            ) : alerts.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-400">
                No job alerts saved yet. Create one above to get notified
                automatically.
              </p>
            ) : (
              alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 transition-colors ${
                    alert.active
                      ? "border-slate-200 bg-white"
                      : "border-slate-100 bg-slate-50 opacity-70"
                  }`}
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">
                        {alert.alertName}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          alert.active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {alert.active ? "Active" : "Paused"}
                      </span>
                      {alert.matchCount > 0 && (
                        <span className="rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-bold text-primary-700">
                          {alert.matchCount} match
                          {alert.matchCount > 1 ? "es" : ""}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {[
                        alert.keywords && `Keywords: ${alert.keywords}`,
                        alert.location && `Location: ${alert.location}`,
                        alert.workMode && alert.workMode,
                        alert.minSalaryAnnual &&
                          `Min ₹${(alert.minSalaryAnnual / 100_000).toFixed(1)} LPA`,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "All newly published jobs"}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleMutation.mutate(alert.id)}
                      title={alert.active ? "Pause alert" : "Resume alert"}
                      className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                    >
                      {alert.active ? (
                        <Bell className="h-3.5 w-3.5 text-primary-600" />
                      ) : (
                        <BellOff className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMutation.mutate(alert.id)}
                      title="Delete alert"
                      className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
