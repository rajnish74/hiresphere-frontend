import React, { useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { candidateService } from "@/services/candidateService";
import { getErrorMessage } from "@/lib/errors";
import { NOTE_MAX, type ApplyErrors, type ApplyFormData } from "./types";
import { AiCoverLetterCard } from "./AiCoverLetterCard";

interface Props {
  form: ApplyFormData;
  errors: ApplyErrors;
  jobId: number;
  onChange: (patch: Partial<ApplyFormData>) => void;
}

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = /\.pdf$/i;

export const Step2ResumeSelect: React.FC<Props> = ({
  form,
  errors,
  jobId,
  onChange,
}) => {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);

  const upload = useMutation({
    mutationFn: (file: File) => candidateService.uploadResume(file),
    onSuccess: (res, file) => {
      const savedName =
        res?.data?.originalName ?? res?.originalName ?? file.name;

      onChange({ resumeName: savedName });
      qc.invalidateQueries({ queryKey: ["candidate"] });

      toast.success("Resume uploaded", {
        description: `${savedName} is now the resume on your profile.`,
      });
    },
    onError: (err) =>
      toast.error("Upload failed", {
        description: getErrorMessage(err, "Could not upload the resume."),
      }),
    onSettled: () => {
      if (fileRef.current) fileRef.current.value = "";
    },
  });

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED.test(file.name)) {
      toast.error("PDF files only", {
        description: "Please choose a resume saved as a PDF.",
      });

      if (fileRef.current) fileRef.current.value = "";
      return;
    }

    if (file.size > MAX_BYTES) {
      toast.error("File too large", {
        description: "Please choose a file under 5 MB.",
      });

      if (fileRef.current) fileRef.current.value = "";
      return;
    }

    upload.mutate(file);
  };

  const hasResume = form.resumeName.trim() !== "";
  const pick = () => fileRef.current?.click();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-bold text-slate-900">Resume & note</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          The employer receives a copy of your resume with this application.
        </p>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={handleFile}
        aria-label="Choose resume file"
      />

      {hasResume ? (
        <div className="flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <FileText className="h-6 w-6" />
            </div>

            <div className="min-w-0">
              <p
                className="truncate text-xs font-bold text-slate-900"
                title={form.resumeName}
              >
                {form.resumeName.trim()}
              </p>

              <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" />
                On your profile
              </p>
            </div>
          </div>

          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={upload.isPending}
            onClick={pick}
            className="h-9 shrink-0 cursor-pointer self-start rounded-xl border-emerald-300 bg-white px-3.5 text-xs text-emerald-800 hover:bg-emerald-100 sm:self-center"
          >
            {upload.isPending ? (
              <>
                <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                Uploading...
              </>
            ) : (
              "Replace"
            )}
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={pick}
          disabled={upload.isPending}
          className={`group w-full cursor-pointer space-y-2.5 rounded-2xl border-2 border-dashed p-8 text-center transition-all hover:bg-primary-50/40 ${
            errors.resumeName
              ? "border-rose-300 bg-rose-50/30"
              : "border-primary-200/80 bg-primary-50/20 hover:border-primary-300"
          }`}
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-100/70 text-primary-600 transition-transform group-hover:scale-105">
            {upload.isPending ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <Upload className="h-6 w-6" />
            )}
          </div>

          <div>
            <p className="text-xs font-bold text-slate-800">
              {upload.isPending ? "Uploading..." : "Upload your resume"}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              PDF only, up to 5 MB
            </p>
          </div>
        </button>
      )}

      {errors.resumeName && (
        <p
          role="alert"
          className="flex items-center gap-1 text-[11px] font-medium text-rose-600"
        >
          <AlertCircle className="h-3 w-3" />
          {errors.resumeName}
        </p>
      )}

      <p className="text-[11px] text-slate-400">
        Uploading a new file replaces the resume on your profile, so your next
        applications use it too.
      </p>

      {/* AI Cover Letter Generator */}
      <AiCoverLetterCard
        jobId={jobId}
        onUseCoverLetter={(text) => onChange({ note: text.slice(0, NOTE_MAX) })}
      />

      <FormField
        label="Message to the hiring team (optional)"
        hint={`${form.note.length} / ${NOTE_MAX}`}
        error={errors.note}
      >
        {({ invalid, ...a11y }) => (
          <textarea
            {...a11y}
            aria-invalid={invalid || undefined}
            rows={5}
            maxLength={NOTE_MAX}
            value={form.note}
            onChange={(e) => onChange({ note: e.target.value })}
            placeholder="A few lines on why you are a good fit for this role."
            className={`w-full resize-y rounded-xl border p-3.5 text-xs leading-relaxed text-slate-900 transition-all placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
              invalid
                ? "border-rose-300 focus:ring-rose-500"
                : "border-slate-200 focus:border-transparent focus:ring-primary-500"
            }`}
          />
        )}
      </FormField>
    </div>
  );
};
