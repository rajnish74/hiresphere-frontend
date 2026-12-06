import React, { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowRight,
  Download,
  Eye,
  FileText,
  Loader2,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { candidateService } from "@/services/candidateService";
import { getErrorMessage } from "@/lib/errors";

interface ResumeTabProps {
  initialResumeName?: string | null;
  onGoToSkills?: () => void;
  onResumeChange?: (name: string | null) => void;
}

// Mirrors ResumeService.java: PDF only (it checks the %PDF- header), 5 MB max.
const MAX_BYTES = 5 * 1024 * 1024;

export const ResumeTab: React.FC<ResumeTabProps> = ({
  initialResumeName = null,
  onGoToSkills,
  onResumeChange,
}) => {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);

  const [currentResume, setCurrentResume] = useState<string | null>(
    initialResumeName,
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewState, setPreviewState] = useState<
    "idle" | "loading" | "error"
  >("idle");

  useEffect(
    () => setCurrentResume(initialResumeName || null),
    [initialResumeName],
  );

  // Release the blob URL when it changes or the tab unmounts.
  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  // Esc closes the preview.
  useEffect(() => {
    if (!previewOpen) return;

    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setPreviewOpen(false);

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [previewOpen]);

  const refreshRelated = () =>
    qc.invalidateQueries({ queryKey: ["candidate"] });

  // Upload mutation
  const upload = useMutation({
    mutationFn: (file: File) => candidateService.uploadResume(file),

    onSuccess: (_r, file) => {
      setCurrentResume(file.name);
      onResumeChange?.(file.name);

      setPreviewUrl(null);
      refreshRelated();

      toast.success("Resume uploaded", {
        description: `${file.name} is now the resume on your profile.`,
      });
    },

    onError: (err) =>
      toast.error("Upload failed", {
        description: getErrorMessage(err, "Could not upload your resume."),
      }),

    onSettled: () => {
      if (fileRef.current) fileRef.current.value = "";
    },
  });

  // Remove mutation
  const remove = useMutation({
    mutationFn: candidateService.deleteResume,

    onSuccess: () => {
      setCurrentResume(null);
      onResumeChange?.(null);

      setPreviewUrl(null);
      setConfirmDelete(false);
      refreshRelated();

      toast.success("Resume removed");
    },

    onError: (err) => {
      setConfirmDelete(false);

      toast.error("Could not remove the resume", {
        description: getErrorMessage(err),
      });
    },
  });

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!/\.pdf$/i.test(file.name)) {
      toast.error("PDF files only", {
        description: "Please choose a resume saved as a PDF.",
      });

      if (fileRef.current) fileRef.current.value = "";
      return;
    }

    if (file.size > MAX_BYTES) {
      toast.error("File too large", {
        description: "Please choose a PDF under 5 MB.",
      });

      if (fileRef.current) fileRef.current.value = "";
      return;
    }

    upload.mutate(file);
  };

  const openPreview = async () => {
    setPreviewOpen(true);

    if (previewUrl) return;

    setPreviewState("loading");

    try {
      const blob = await candidateService.downloadResumeBlob();

      setPreviewUrl(URL.createObjectURL(blob));
      setPreviewState("idle");
    } catch {
      setPreviewState("error");
    }
  };

  const download = async () => {
    try {
      const blob = await candidateService.downloadResumeBlob();
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = currentResume || "resume.pdf";

      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error("Download failed", {
        description: getErrorMessage(err, "Could not download the resume."),
      });
    }
  };

  const pick = () => !upload.isPending && fileRef.current?.click();

  return (
    <div className="space-y-6">
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={handleFile}
        aria-label="Choose resume PDF"
      />

      <div>
        <h2 className="text-base font-bold text-slate-900">Resume</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          One PDF resume. Employers receive a copy of it when you apply.
        </p>
      </div>

      {currentResume ? (
        <div className="space-y-4">
          <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 sm:p-5">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                <FileText className="h-6 w-6" />
              </div>

              <div className="min-w-0">
                <p
                  className="truncate text-sm font-bold text-slate-900"
                  title={currentResume}
                >
                  {currentResume.trim()}
                </p>

                <p className="mt-0.5 text-[11px] text-slate-400">
                  PDF · on your profile
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={openPreview}
                className="h-9 cursor-pointer rounded-xl bg-white px-3.5 text-xs font-semibold"
              >
                <Eye className="mr-1.5 h-3.5 w-3.5" />
                Preview
              </Button>

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={download}
                className="h-9 cursor-pointer rounded-xl bg-white px-3.5 text-xs font-semibold"
              >
                <Download className="mr-1.5 h-3.5 w-3.5" />
                Download
              </Button>

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={pick}
                disabled={upload.isPending}
                className="h-9 cursor-pointer rounded-xl bg-white px-3.5 text-xs font-semibold"
              >
                {upload.isPending ? (
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                )}

                {upload.isPending ? "Uploading..." : "Replace"}
              </Button>

              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="ml-auto flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          </div>

          {/* AI Skills Extraction Nudge */}
          {onGoToSkills && (
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-primary-200/70 bg-gradient-to-r from-primary-50/70 via-white to-slate-50/60 p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-100/80 text-primary-600">
                  <Sparkles className="h-4 w-4" />
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-900">
                    Auto-fill skills from this resume with AI
                  </p>

                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Contact details are stripped automatically before scanning.
                    You review and pick which skills to add.
                  </p>
                </div>
              </div>

              <Button
                type="button"
                size="sm"
                variant="primary"
                onClick={onGoToSkills}
                className="h-9 shrink-0 cursor-pointer rounded-xl px-3.5 text-xs font-semibold"
              >
                Extract Skills
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={pick}
          disabled={upload.isPending}
          className="group w-full cursor-pointer space-y-3 rounded-2xl border-2 border-dashed border-primary-200/80 bg-primary-50/20 p-8 text-center transition-all hover:border-primary-300 hover:bg-primary-50/40"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-100/70 text-primary-600 transition-transform group-hover:scale-105">
            {upload.isPending ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <Upload className="h-6 w-6" />
            )}
          </div>

          <div>
            <p className="text-sm font-bold text-slate-900">
              {upload.isPending ? "Uploading..." : "Upload your resume"}
            </p>

            <p className="mt-0.5 text-xs text-slate-400">
              PDF only, up to 5 MB
            </p>
          </div>

          <p className="mx-auto flex w-fit items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-700">
            <AlertCircle className="h-3 w-3" />
            You need a resume to apply for jobs (+20% profile strength)
          </p>
        </button>
      )}

      {/* Preview */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Resume preview"
        >
          <div className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-4 py-3 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <FileText className="h-4 w-4 shrink-0 text-primary-600" />

                <h3 className="truncate text-xs font-bold text-slate-900">
                  {currentResume}
                </h3>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={download}
                  className="h-8 cursor-pointer bg-white text-xs font-semibold"
                >
                  <Download className="mr-1.5 h-3.5 w-3.5" />
                  Download
                </Button>

                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label="Close preview"
                  className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative flex-1 bg-slate-100">
              {previewState === "loading" ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white">
                  <Loader2 className="h-7 w-7 animate-spin text-primary-600" />
                  <p className="text-xs text-slate-400">Loading preview...</p>
                </div>
              ) : previewUrl ? (
                <iframe
                  src={previewUrl}
                  title="Resume preview"
                  className="h-full w-full border-0"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
                  <AlertCircle className="h-6 w-6 text-slate-400" />

                  <p className="text-xs text-slate-500">
                    The preview could not be loaded. You can still download the
                    file.
                  </p>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={openPreview}
                    className="cursor-pointer bg-white text-xs"
                  >
                    Try again
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmationModal
        isOpen={confirmDelete}
        title="Remove your resume?"
        description="You will need to upload a resume again before you can apply to jobs. Applications you already sent keep their own copy."
        confirmLabel="Yes, remove"
        cancelLabel="Keep resume"
        variant="danger"
        isLoading={remove.isPending}
        onConfirm={() => remove.mutate()}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
};
