import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  FileText,
  Info,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { getErrorMessage } from "@/lib/errors";
import { useResumeSkillSuggestions } from "../hooks/useCandidateAi";
import { AiQuotaBadge } from "./AiQuotaBadge";

interface ResumeAiSkillsCardProps {
  existingSkills: string[];
  resumeName?: string | null;
  onAddSkills: (skills: string[]) => Promise<void> | void;
  onGoToResume?: () => void;
}

export const ResumeAiSkillsCard: React.FC<ResumeAiSkillsCardProps> = ({
  existingSkills,
  resumeName,
  onAddSkills,
  onGoToResume,
}) => {
  const [consent, setConsent] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const suggest = useResumeSkillSuggestions();

  const existingKeys = useMemo(
    () => new Set(existingSkills.map((s) => s.trim().toLowerCase())),
    [existingSkills],
  );

  const { newSuggestions, alreadyOnProfile } = useMemo(() => {
    const all = suggest.data?.skills ?? [];
    const fresh: string[] = [];
    const present: string[] = [];

    for (const item of all) {
      const isAlreadyPresent =
        item.onProfile || existingKeys.has(item.name.trim().toLowerCase());
      if (isAlreadyPresent) {
        present.push(item.name);
      } else {
        fresh.push(item.name);
      }
    }
    return { newSuggestions: fresh, alreadyOnProfile: present };
  }, [suggest.data, existingKeys]);

  const handleScan = () => {
    if (!consent) return;
    suggest.mutate(true, {
      onSuccess: (data) => {
        const initialSelected = data.skills
          .filter(
            (s) =>
              !s.onProfile && !existingKeys.has(s.name.trim().toLowerCase()),
          )
          .map((s) => s.name);
        setSelected(initialSelected);
      },
      onError: (err) => {
        toast.error("Resume scan failed", {
          description: getErrorMessage(
            err,
            "Could not extract skills from your resume.",
          ),
        });
      },
    });
  };

  const toggleSkill = (skill: string) => {
    setSelected((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill],
    );
  };

  const handleAddSelected = async () => {
    const toAdd = selected.filter(
      (s) => !existingKeys.has(s.trim().toLowerCase()),
    );
    if (toAdd.length === 0) return;

    setIsSaving(true);
    try {
      await onAddSkills(toAdd);
      setSelected([]);
    } finally {
      setIsSaving(false);
    }
  };

  const selectedCount = selected.filter(
    (s) => !existingKeys.has(s.trim().toLowerCase()),
  ).length;

  const errorMessage = suggest.isError
    ? getErrorMessage(suggest.error, "Could not analyze your resume.")
    : null;
  const isMissingResumeError =
    errorMessage?.toLowerCase().includes("no resume") ?? false;

  return (
    <div className="rounded-2xl border border-primary-200/70 bg-gradient-to-br from-primary-50/60 via-white to-slate-50/70 p-5 sm:p-6 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-100/80 text-primary-600">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Suggest Skills from Your Resume
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Let AI scan your uploaded PDF and suggest skills to add. Nothing
              is saved until you confirm.
            </p>
          </div>
        </div>

        <AiQuotaBadge />
      </div>

      {/* Privacy + Consent + Action */}
      <div className="rounded-xl border border-slate-200/80 bg-white/90 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            Contact details (email, phone, links) are automatically stripped
            before AI sees your resume.
          </span>

          {resumeName ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600">
              <FileText className="h-3 w-3 text-slate-400" />
              <span className="max-w-[180px] truncate">{resumeName}</span>
            </span>
          ) : (
            onGoToResume && (
              <button
                type="button"
                onClick={onGoToResume}
                className="inline-flex items-center gap-1 font-semibold text-primary-600 hover:text-primary-700 cursor-pointer"
              >
                <Upload className="h-3 w-3" /> Upload PDF first
              </button>
            )
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-1">
          <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
            />
            <span>
              I agree to analyze my uploaded resume PDF for skill suggestions.
            </span>
          </label>

          <Button
            type="button"
            size="md"
            disabled={!consent || suggest.isPending}
            onClick={handleScan}
            className="h-9 shrink-0 rounded-xl px-4 text-xs font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {suggest.isPending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Scanning Resume...
              </>
            ) : suggest.data ? (
              <>
                <RefreshCw className="h-3.5 w-3.5" />
                Rescan Resume
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Scan Resume
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Loading State */}
      {suggest.isPending && (
        <div className="flex items-center gap-3 rounded-xl border border-primary-100 bg-primary-50/40 px-4 py-3 text-xs text-primary-700">
          <Loader2 className="h-4 w-4 animate-spin shrink-0" />
          <span>
            Extracting text, removing contact info, and identifying technical
            skills...
          </span>
        </div>
      )}

      {/* Error State */}
      {errorMessage && !suggest.isPending && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/80 px-4 py-3 text-xs text-rose-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          {isMissingResumeError && onGoToResume && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onGoToResume}
              className="h-7 rounded-lg bg-white text-rose-700 border-rose-200 hover:bg-rose-50 cursor-pointer"
            >
              Go to Resume Tab
            </Button>
          )}
        </div>
      )}

      {/* Results */}
      {suggest.data && !suggest.isPending && (
        <div className="space-y-4 rounded-xl border border-slate-200/80 bg-white p-4">
          {/* Metadata strip */}
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold ${
                suggest.data.degraded
                  ? "border-amber-200 bg-amber-50 text-amber-700"
                  : "border-primary-200 bg-primary-50 text-primary-700"
              }`}
            >
              <Sparkles className="h-3 w-3" />
              {suggest.data.source === "AI" ? "AI Analysis" : "Keyword Match"}
            </span>

            {suggest.data.cached && (
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium text-slate-600">
                Cached
              </span>
            )}

            {suggest.data.contactDetailsRemoved > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700">
                <ShieldCheck className="h-3 w-3" />
                {suggest.data.contactDetailsRemoved} contact detail
                {suggest.data.contactDetailsRemoved === 1 ? "" : "s"} redacted
              </span>
            )}

            {suggest.data.partial && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-medium text-amber-700">
                <Info className="h-3 w-3" />
                Read {suggest.data.pagesRead} of {suggest.data.totalPages} pages
              </span>
            )}
          </div>

          {suggest.data.degraded && suggest.data.degradedReason && (
            <p className="text-[11px] text-amber-700 bg-amber-50/70 border border-amber-200/70 rounded-lg px-3 py-2">
              {suggest.data.degradedReason}
            </p>
          )}

          {/* New skills to add */}
          {newSuggestions.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-700">
                  Suggested New Skills ({newSuggestions.length})
                </p>
                <div className="flex items-center gap-3 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setSelected(newSuggestions)}
                    className="text-primary-600 hover:text-primary-700 cursor-pointer"
                  >
                    Select all
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelected([])}
                    className="text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {newSuggestions.map((skill) => {
                  const isChecked = selected.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        isChecked
                          ? "border-primary-600 bg-primary-600 text-white shadow-2xs"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:border-primary-300 hover:bg-primary-50/40"
                      }`}
                    >
                      <Check
                        className={`h-3.5 w-3.5 ${
                          isChecked ? "opacity-100" : "opacity-30"
                        }`}
                      />
                      <span>{skill}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-end pt-1">
                <Button
                  type="button"
                  size="md"
                  disabled={selectedCount === 0 || isSaving}
                  onClick={handleAddSelected}
                  className="h-9 rounded-xl px-4 text-xs font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      Add {selectedCount} Skill{selectedCount === 1 ? "" : "s"}{" "}
                      to Profile
                    </>
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50/70 border border-emerald-200/70 px-3.5 py-2.5 text-xs text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                {alreadyOnProfile.length > 0
                  ? "All skills detected in your resume are already on your profile!"
                  : "No recognizable technical skills were found in this resume."}
              </span>
            </div>
          )}

          {/* Already on profile */}
          {alreadyOnProfile.length > 0 && (
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Already on Your Profile ({alreadyOnProfile.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {alreadyOnProfile.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-500"
                  >
                    <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
