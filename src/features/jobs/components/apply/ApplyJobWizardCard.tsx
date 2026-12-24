import React from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Loader2,
  MailCheck,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { humanizeEnum } from "@/lib/format";
import type { PublicJobDetail } from "@/types/job";
import { TargetJobSnapshotCard } from "./TargetJobSnapshotCard";
import { Step1ApplicationDetails } from "./Step1ApplicationDetails";
import { Step2ResumeSelect } from "./Step2ResumeSelect";
import { Step3Review } from "./Step3Review";
import type { ApplyErrors, ApplyFormData } from "./types";

interface ApplyJobWizardCardProps {
  jobId: number;
  job: PublicJobDetail;
  salary: string;
  matchPercent: number | null;
  step: number;
  isLast: boolean;
  unverified: boolean;
  resending: boolean;
  submitting: boolean;
  form: ApplyFormData;
  errors: ApplyErrors;
  onPatch: (p: Partial<ApplyFormData>) => void;
  onResend: () => void;
  onGoTo: (n: number) => void;
  onNext: () => void;
}

export const ApplyJobWizardCard: React.FC<ApplyJobWizardCardProps> = ({
  jobId,
  job,
  salary,
  matchPercent,
  step,
  isLast,
  unverified,
  resending,
  submitting,
  form,
  errors,
  onPatch,
  onResend,
  onGoTo,
  onNext,
}) => (
  <>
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
          disabled={resending}
          onClick={onResend}
          className="h-9 shrink-0 cursor-pointer rounded-xl border-amber-300 bg-white text-xs font-semibold text-amber-800 hover:bg-amber-100"
        >
          {resending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <MailCheck className="mr-1.5 h-3.5 w-3.5" />
          )}
          Resend link
        </Button>
      </div>
    )}

    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-1">
        <TargetJobSnapshotCard
          title={job.title}
          company={job.companyName}
          location={job.location || "Location not specified"}
          salary={salary}
          jobType={humanizeEnum(job.jobType)}
          workMode={humanizeEnum(job.workMode)}
          matchPercent={matchPercent}
        />

        <Card className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 shadow-2xs">
          <p className="text-xs font-bold text-slate-800">What happens next</p>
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
            errors={errors}
            onChange={onPatch}
          />
        )}
        {step === 2 && (
          <Step2ResumeSelect
            jobId={jobId}
            form={form}
            errors={errors}
            onChange={onPatch}
          />
        )}
        {step === 3 && (
          <Step3Review
            form={form}
            companyName={job.companyName}
            onEdit={onGoTo}
          />
        )}

        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-slate-200 bg-white/95 p-3 backdrop-blur-md lg:static lg:border-t lg:bg-transparent lg:p-0 lg:pt-5 lg:backdrop-blur-none">
          {step > 1 ? (
            <Button
              variant="outline"
              size="md"
              onClick={() => onGoTo(step - 1)}
              disabled={submitting}
              className="h-11 cursor-pointer rounded-xl px-4 text-xs font-semibold"
            >
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5" /> Back
            </Button>
          ) : (
            <span />
          )}

          <Button
            size="md"
            onClick={onNext}
            disabled={submitting || (isLast && unverified)}
            className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-6 text-xs font-bold shadow-xs sm:flex-none"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
              </>
            ) : isLast ? (
              "Submit application"
            ) : (
              <>
                Continue <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  </>
);
