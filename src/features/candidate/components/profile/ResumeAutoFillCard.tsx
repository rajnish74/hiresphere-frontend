import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import {
  resumeParserService,
  type ParsedResumeProfile,
} from "@/services/resumeParserService";
import { getErrorMessage } from "@/lib/errors";
import {
  applyParsedProfile,
  type AutoFillSectionKey,
  type AutoFillSelection,
} from "./resumeAutoFillMapper";
import { ResumeAutoFillPreview } from "./ResumeAutoFillPreview";

interface ResumeAutoFillCardProps {
  hasResume: boolean;
  onApplied?: () => Promise<void> | void;
}

const DEFAULT_SELECTION: AutoFillSelection = {
  basic: true,
  skills: true,
  experience: true,
  education: true,
  projects: true,
};

export const ResumeAutoFillCard: React.FC<ResumeAutoFillCardProps> = ({
  hasResume,
  onApplied,
}) => {
  const [parsed, setParsed] = useState<ParsedResumeProfile | null>(null);
  const [applying, setApplying] = useState(false);
  const [selected, setSelected] =
    useState<AutoFillSelection>(DEFAULT_SELECTION);

  const parseMutation = useMutation({
    mutationFn: resumeParserService.parseResume,
    onSuccess: (data) => {
      setParsed(data);
      setSelected(DEFAULT_SELECTION);
      toast.success("Resume parsed! Review and apply to your profile.");
    },
    onError: (err) =>
      toast.error("Could not parse resume", {
        description: getErrorMessage(err, "Try again in a moment."),
      }),
  });

  const handleToggle = (key: AutoFillSectionKey) =>
    setSelected((prev) => ({ ...prev, [key]: !prev[key] }));

  const handleApply = async () => {
    if (!parsed) return;

    setApplying(true);

    try {
      const { saved, skipped, failed } = await applyParsedProfile(
        parsed,
        selected,
      );

      await onApplied?.();

      const skipNote = skipped > 0 ? `, ${skipped} duplicate(s) skipped` : "";

      if (failed === 0 && saved > 0) {
        toast.success(`Profile updated (${saved} saved${skipNote})!`);
        setParsed(null);
      } else if (saved === 0 && skipped > 0 && failed === 0) {
        toast.info(`Already up to date (${skipped} duplicate(s) skipped).`);
        setParsed(null);
      } else if (saved > 0) {
        toast.warning(`Saved ${saved}, ${failed} failed${skipNote}.`);
        setParsed(null);
      } else {
        toast.error(
          "Nothing could be saved. Check browser console for details.",
        );
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update profile."));
    } finally {
      setApplying(false);
    }
  };

  if (!hasResume) return null;

  return (
    <div className="space-y-4 rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            AI Resume Auto-Fill
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Extract your headline, bio, skills, experience, education & projects
            from your PDF. Nothing is saved until you review and confirm.
          </p>
        </div>

        {!parsed && (
          <Button
            type="button"
            size="sm"
            onClick={() => parseMutation.mutate()}
            disabled={parseMutation.isPending}
            className="cursor-pointer rounded-xl text-xs font-semibold"
          >
            {parseMutation.isPending ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <Wand2 className="mr-1.5 h-3.5 w-3.5" />
            )}
            {parseMutation.isPending ? "Parsing PDF..." : "Parse Resume"}
          </Button>
        )}
      </div>

      {parsed && (
        <ResumeAutoFillPreview
          parsed={parsed}
          selected={selected}
          applying={applying}
          onToggle={handleToggle}
          onApply={handleApply}
          onDiscard={() => setParsed(null)}
        />
      )}
    </div>
  );
};
