import React, { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  MailCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, PageLoader } from "@/components/common/states";
import { candidateService } from "@/services/candidateService";
import { jobService } from "@/services/jobService";
import { authService } from "@/services/authService";
import { useAuth } from "@/context/AuthContext";
import { queryKeys } from "@/lib/queryKeys";
import { getErrorMessage, getErrorStatus } from "@/lib/errors";
import { formatSalary, humanizeEnum } from "@/lib/format";
import type { JobFlags, PublicJobDetail } from "@/types/job";

import {
  ApplyStepperNav,
  APPLY_STEP_COUNT,
} from "./components/apply/ApplyStepperNav";
import { TargetJobSnapshotCard } from "./components/apply/TargetJobSnapshotCard";
import { Step1ApplicationDetails } from "./components/apply/Step1ApplicationDetails";
import { Step2ResumeSelect } from "./components/apply/Step2ResumeSelect";
import { Step3Review } from "./components/apply/Step3Review";
import {
  normalizePhone,
  validateDetails,
  validateResume,
  type ApplyErrors,
  type ApplyFormData,
  type ApplyPrefill,
} from "./components/apply/types";
import { trackAnalyticsEvent } from "@/services/analyticsService";

const NO_RESUME = "No resume uploaded";

export const ApplyJobPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user, refreshUser } = useAuth();

  const [step, setStep] = useState(1);
  const [showErrors, setShowErrors] = useState(false);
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

  // ---- data ----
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

  // Fill the form once from the profile, never overwriting what the user typed.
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

  // The email-verified flag may be stale (verified in another tab): refresh once.
  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  // ---- actions ----
  const resend = useMutation({
    mutationFn: authService.resendVerification,
    onSuccess: () =>
      toast.success("Verification link sent", {
        description: `Check your inbox (${user?.email}).`,
      }),
    onError: (err) =>
      toast.error("Could not resend", {
        description: getErrorMessage(err),
      }),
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

  // ---- guards ----
  if (!id) return <Navigate to="/jobs" replace />;

  if (jobQuery.isLoading || flagsQuery.isLoading) {
    return <PageLoader label="Loading application..." />;
  }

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

  // ---- step logic ----
  const errors: ApplyErrors =
    step === 1 ? validateDetails(form) : step === 2 ? validateResume(form) : {};

  const shownErrors: ApplyErrors = showErrors ? errors : {};
  const unverified = user !== null && !user.emailVerified;
  const isLast = step === APPLY_STEP_COUNT;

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

  const goTo = (n: number) => {
    setShowErrors(false);
    setStep(n);
  };

  const salary =
    formatSalary(job.salaryMin, job.salaryMax, job.salaryPeriod ?? "YEAR") ??
    "Salary not disclosed";

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-28 lg:pb-16">
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <button
          type="button"
          onClick={() => navigate(`/jobs/${id}`)}
          className="flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap font-semibold text-slate-600 transition-colors hover:text-primary-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to job
        </button>

        <span aria-hidden="true">/</span>

        <span className="min-w-0 truncate">
          Apply for <strong className="text-slate-800">{job.title}</strong> at{" "}
          {job.companyName}
        </span>
      </div>

      {unverified && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />

            <p>
              <strong>Verify your email to submit.</strong> You can fill in the
              form now, but employers only receive applications from verified
              accounts.
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            disabled={resend.isPending}
            onClick={() => resend.mutate()}
            className="h-9 shrink-0 cursor-pointer rounded-xl border-amber-300 bg-white text-xs font-semibold text-amber-800 hover:bg-amber-100"
          >
            {resend.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <MailCheck className="mr-1.5 h-3.5 w-3.5" />
            )}
            Resend link
          </Button>
        </div>
      )}

      <ApplyStepperNav currentStep={step} />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-1">
          <TargetJobSnapshotCard
            title={job.title}
            company={job.companyName}
            location={job.location || "Location not specified"}
            salary={salary}
            jobType={humanizeEnum(job.jobType)}
            workMode={humanizeEnum(job.workMode)}
            matchPercent={flagsQuery.data?.matchPercent ?? null}
          />

          <Card className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 shadow-2xs">
            <p className="text-xs font-bold text-slate-800">
              What happens next
            </p>

            <ol className="list-decimal space-y-1 pl-4 text-[11px] leading-relaxed text-slate-600">
              <li>{job.companyName} receives your details and resume.</li>
              <li>Follow the status under My Applications.</li>
              <li>
                You get an email and an in-app notification when it changes.
              </li>
            </ol>
          </Card>
        </div>

        <Card className="space-y-6 p-5 shadow-xs sm:p-8 lg:col-span-2">
          {step === 1 && (
            <Step1ApplicationDetails
              form={form}
              errors={shownErrors}
              onChange={patch}
            />
          )}

          {step === 2 && (
            <Step2ResumeSelect
              jobId={Number(id)}
              form={form}
              errors={shownErrors}
              onChange={patch}
            />
          )}

          {step === 3 && (
            <Step3Review
              form={form}
              companyName={job.companyName}
              onEdit={goTo}
            />
          )}

          {/* Fixed to the bottom on phones so the buttons never scroll away */}
          <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-slate-200 bg-white/95 p-3 backdrop-blur-md lg:static lg:border-t lg:bg-transparent lg:p-0 lg:pt-5 lg:backdrop-blur-none">
            {step > 1 ? (
              <Button
                variant="outline"
                size="md"
                onClick={() => goTo(step - 1)}
                disabled={submit.isPending}
                className="h-11 cursor-pointer rounded-xl px-4 text-xs font-semibold"
              >
                <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                Back
              </Button>
            ) : (
              <span />
            )}

            <Button
              size="md"
              onClick={goNext}
              disabled={submit.isPending || (isLast && unverified)}
              className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-6 text-xs font-bold shadow-xs sm:flex-none"
            >
              {submit.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : isLast ? (
                "Submit application"
              ) : (
                <>
                  Continue
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};
