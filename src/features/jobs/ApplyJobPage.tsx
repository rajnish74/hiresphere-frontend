import React, { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, PageLoader } from "@/components/common/states";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { candidateService } from "@/services/candidateService";
import { jobService } from "@/services/jobService";
import { authService } from "@/services/authService";
import { trackAnalyticsEvent } from "@/services/analyticsService";
import { useAuth } from "@/context/AuthContext";
import { queryKeys } from "@/lib/queryKeys";
import { getErrorMessage, getErrorStatus } from "@/lib/errors";
import { formatSalary, humanizeEnum } from "@/lib/format";
import type { JobFlags, PublicJobDetail } from "@/types/job";
import {
  ApplyStepperNav,
  APPLY_STEP_COUNT,
} from "./components/apply/ApplyStepperNav";
import { ApplyJobWizardCard } from "./components/apply/ApplyJobWizardCard";
import {
  normalizePhone,
  validateDetails,
  validateResume,
  type ApplyErrors,
  type ApplyFormData,
  type ApplyPrefill,
} from "./components/apply/types";

const NO_RESUME = "No resume uploaded";

export const ApplyJobPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user, refreshUser } = useAuth();

  const [step, setStep] = useState(1);
  const [showErrors, setShowErrors] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [form, setForm] = useState<ApplyFormData>({
    fullName: user?.fullName ?? "",
    email: user?.email ?? "",
    phone: "",
    currentLocation: "",
    expectedSalary: "",
    availableFrom: "",
    resumeName: "",
    note: "",
  });
  const patch = (p: Partial<ApplyFormData>) => setForm((f) => ({ ...f, ...p }));

  const jobQuery = useQuery({
    queryKey: queryKeys.jobs.detail(id ?? ""),
    queryFn: () => jobService.getJobDetail(id as string),
    enabled: Boolean(id),
    select: (res) => res.data as PublicJobDetail,
  });

  const flagsQuery = useQuery({
    queryKey: queryKeys.jobs.flags([Number(id)]),
    queryFn: () => candidateService.getJobFlags([Number(id)]),
    enabled: Boolean(id),
    select: (res) => (res.data as Record<number, JobFlags>)[Number(id)],
  });

  const prefillQuery = useQuery({
    queryKey: ["candidate", "apply-prefill"],
    queryFn: candidateService.getApplyPrefill,
    staleTime: 0,
    select: (res) => res.data as ApplyPrefill,
  });

  const prefilled = useRef(false);
  useEffect(() => {
    const p = prefillQuery.data;
    if (!p || prefilled.current) return;
    prefilled.current = true;
    setForm((prev) => ({
      ...prev,
      fullName: p.fullName || prev.fullName,
      email: p.email || prev.email,
      phone: prev.phone || p.phone || "",
      currentLocation: prev.currentLocation || p.location || "",
      resumeName:
        p.resumeName && p.resumeName !== NO_RESUME
          ? p.resumeName
          : prev.resumeName,
    }));
  }, [prefillQuery.data]);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const resend = useMutation({
    mutationFn: authService.resendVerification,
    onSuccess: () =>
      toast.success("Verification link sent", {
        description: `Check your inbox (${user?.email}).`,
      }),
    onError: (err) =>
      toast.error("Could not resend", { description: getErrorMessage(err) }),
  });

  const submit = useMutation({
    mutationFn: () =>
      candidateService.applyToJob(id as string, {
        coverLetter: form.note.trim() || undefined,
        phone: normalizePhone(form.phone),
        currentLocation: form.currentLocation.trim() || undefined,
        expectedSalary: form.expectedSalary.trim()
          ? Number(form.expectedSalary)
          : undefined,
        availableFrom: form.availableFrom || undefined,
      }),
    onSuccess: (res) => {
      trackAnalyticsEvent("APPLY_SUBMIT", `/jobs/${id}`);
      qc.invalidateQueries({ queryKey: queryKeys.jobs.all });
      qc.invalidateQueries({ queryKey: ["candidate"] });
      qc.invalidateQueries({ queryKey: queryKeys.notifications.all });
      toast.success("Application submitted", {
        description: `${jobQuery.data?.companyName ?? "The employer"} has received it.`,
      });
      const appId = res?.data?.id;
      navigate(appId ? `/applications?open=${appId}` : "/applications", {
        replace: true,
      });
    },
    onError: (err) => {
      const msg = getErrorMessage(err, "Failed to submit your application.");
      if (getErrorStatus(err) === 409) {
        toast.info("You have already applied to this job");
        navigate(`/jobs/${id}`, { replace: true });
      } else if (msg.toLowerCase().includes("verify")) {
        toast.error("Verify your email first", {
          description: "Applications need a verified email address.",
        });
      } else {
        toast.error("Submission failed", { description: msg });
      }
    },
  });

  if (!id) return <Navigate to="/jobs" replace />;
  if (jobQuery.isLoading || flagsQuery.isLoading)
    return <PageLoader label="Loading application..." />;

  if (jobQuery.isError) {
    return getErrorStatus(jobQuery.error) === 404 ? (
      <EmptyState
        title="This job is no longer open"
        description="It may have been closed or removed by the employer."
        action={
          <Button onClick={() => navigate("/jobs")} className="cursor-pointer">
            Browse open jobs
          </Button>
        }
      />
    ) : (
      <ErrorState
        message={getErrorMessage(jobQuery.error)}
        onRetry={() => jobQuery.refetch()}
      />
    );
  }

  const job = jobQuery.data;
  if (!job) return null;

  if (flagsQuery.data?.applicationStatus) {
    return (
      <EmptyState
        icon={<CheckCircle2 className="h-6 w-6 text-emerald-600" />}
        title="You have already applied to this job"
        description={`Current status: ${humanizeEnum(flagsQuery.data.applicationStatus)}.`}
        action={
          <div className="flex justify-center gap-3">
            <Button
              onClick={() => navigate("/applications")}
              className="cursor-pointer"
            >
              Track application
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate(`/jobs/${id}`)}
              className="cursor-pointer"
            >
              Back to job
            </Button>
          </div>
        }
      />
    );
  }

  const errors: ApplyErrors =
    step === 1 ? validateDetails(form) : step === 2 ? validateResume(form) : {};
  const shownErrors: ApplyErrors = showErrors ? errors : {};
  const unverified = user !== null && !user.emailVerified;
  const isLast = step === APPLY_STEP_COUNT;

  const handleExitClick = () => {
    const hasDraft =
      step > 1 ||
      Boolean(form.note.trim()) ||
      Boolean(form.expectedSalary.trim()) ||
      Boolean(form.availableFrom.trim());
    if (hasDraft) setConfirmExit(true);
    else navigate(`/jobs/${id}`);
  };

  const goTo = (n: number) => {
    setShowErrors(false);
    setStep(n);
  };

  const goNext = () => {
    if (!isLast) {
      if (Object.keys(errors).length > 0) {
        setShowErrors(true);
        return;
      }
      setShowErrors(false);
      setStep((s) => s + 1);
    } else {
      submit.mutate();
    }
  };

  const salary =
    formatSalary(job.salaryMin, job.salaryMax, job.salaryPeriod ?? "YEAR") ??
    "Salary not disclosed";

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-28 lg:pb-16">
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <button
          type="button"
          onClick={handleExitClick}
          className="flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap font-semibold text-slate-600 transition-colors hover:text-primary-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to job
        </button>
        <span aria-hidden="true">/</span>
        <span className="min-w-0 truncate">
          Apply for <strong className="text-slate-800">{job.title}</strong> at{" "}
          {job.companyName}
        </span>
      </div>

      <ApplyStepperNav currentStep={step} />

      <ApplyJobWizardCard
        jobId={Number(id)}
        job={job}
        salary={salary}
        matchPercent={flagsQuery.data?.matchPercent ?? null}
        step={step}
        isLast={isLast}
        unverified={unverified}
        resending={resend.isPending}
        submitting={submit.isPending}
        form={form}
        errors={shownErrors}
        onPatch={patch}
        onResend={() => resend.mutate()}
        onGoTo={goTo}
        onNext={goNext}
      />

      <ConfirmationModal
        isOpen={confirmExit}
        title="Discard application draft?"
        description="You have entered details on this application. Leaving now will discard your unsaved progress."
        confirmLabel="Discard & Exit"
        variant="danger"
        onConfirm={() => navigate(`/jobs/${id}`)}
        onCancel={() => setConfirmExit(false)}
      />
    </div>
  );
};
