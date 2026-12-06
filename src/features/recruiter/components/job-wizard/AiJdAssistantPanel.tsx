import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import {
  recruiterAiService,
  type JdLevel,
  type LanguageFlag,
} from "@/services/recruiterAiService";
import { getErrorMessage } from "@/lib/errors";

const LEVELS: { value: JdLevel; label: string }[] = [
  { value: "INTERN", label: "Intern" },
  { value: "JUNIOR", label: "Junior" },
  { value: "MID", label: "Mid-level" },
  { value: "SENIOR", label: "Senior" },
  { value: "LEAD", label: "Lead" },
];

interface AiJdAssistantPanelProps {
  title: string;
  skills: string[];
  minExperienceYears: number;
  workMode: string;
  location: string;
  description: string;
  setDescription: (v: string) => void;
}

export const AiJdAssistantPanel: React.FC<AiJdAssistantPanelProps> = ({
  title,
  skills,
  minExperienceYears,
  workMode,
  location,
  description,
  setDescription,
}) => {
  const [level, setLevel] = useState<JdLevel>("MID");
  const [highlightsText, setHighlightsText] = useState("");
  const [isDrafting, setIsDrafting] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [flags, setFlags] = useState<LanguageFlag[] | null>(null);
  const [metaNote, setMetaNote] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!title.trim()) {
      toast.error("Enter a Job Title first (Section 1)");
      return;
    }

    setIsDrafting(true);
    setMetaNote(null);

    try {
      const highlights = highlightsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 8);

      const res = await recruiterAiService.generateJobDescription({
        title: title.trim(),
        level,
        skills: skills.slice(0, 15),
        minExperienceYears,
        workMode,
        location: location.trim() || undefined,
        highlights: highlights.length > 0 ? highlights : undefined,
      });

      setDescription(res.description);
      setFlags(res.language?.flags ?? []);
      setMetaNote(
        res.degraded
          ? "Generated using structured fallback outline (AI unavailable)."
          : res.cached
            ? "Loaded from AI cache — review and edit before publishing."
            : "AI draft generated — review and edit before publishing.",
      );

      toast.success("Job description drafted!");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to draft job description"));
    } finally {
      setIsDrafting(false);
    }
  };

  const handleLanguageCheck = async () => {
    if (!description.trim()) {
      toast.error("Write or draft a job description first");
      return;
    }

    setIsChecking(true);

    try {
      const res = await recruiterAiService.checkInclusiveLanguage(description);
      setFlags(res.flags);

      if (res.flags.length === 0) {
        toast.success("No exclusionary or biased wording found!");
      } else {
        toast.info(
          `Found ${res.flags.length} wording suggestion${res.flags.length > 1 ? "s" : ""}`,
        );
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Language check failed"));
    } finally {
      setIsChecking(false);
    }
  };

  const removeFlaggedPhrase = (flag: LanguageFlag) => {
    const regex = new RegExp(
      flag.matched.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i",
    );

    setDescription(
      description
        .replace(regex, "")
        .replace(/\s{2,}/g, " ")
        .trim(),
    );

    setFlags((prev) => (prev ? prev.filter((f) => f !== flag) : null));

    toast.success(`Removed "${flag.matched}"`);
  };

  return (
    <div className="space-y-3 rounded-2xl border border-primary-100 bg-primary-50/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary-600" />
          <span className="text-xs font-bold text-slate-900">
            AI JD Writer & Inclusive Language Guard
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isChecking || !description.trim()}
            onClick={() => void handleLanguageCheck()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {isChecking ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            )}
            Check Bias & Tone
          </button>

          <button
            type="button"
            disabled={isDrafting}
            onClick={() => void handleGenerate()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary-600 px-3.5 py-1.5 text-[11px] font-bold text-white shadow-2xs hover:bg-primary-700 disabled:opacity-60"
          >
            {isDrafting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {isDrafting ? "Drafting JD..." : "Draft JD with AI"}
          </button>
        </div>
      </div>

      {/* Seniority + Optional Highlights */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-600">
            Role Seniority
          </label>
          <div className="flex flex-wrap gap-1">
            {LEVELS.map((l) => (
              <button
                key={l.value}
                type="button"
                onClick={() => setLevel(l.value)}
                className={`cursor-pointer rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                  level === l.value
                    ? "border-primary-600 bg-primary-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <div className="sm:col-span-2 space-y-1">
          <label className="text-[11px] font-semibold text-slate-600">
            Key Highlights (Optional — 1 point per line)
          </label>
          <textarea
            rows={2}
            value={highlightsText}
            onChange={(e) => setHighlightsText(e.target.value)}
            placeholder={`e.g. Build high-throughput Spring Boot APIs
Work directly with founding engineers`}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-primary-500"
          />
        </div>
      </div>

      {metaNote && (
        <p className="text-[11px] font-medium text-primary-700">{metaNote}</p>
      )}

      {/* Inclusive Language Results */}
      {flags !== null && (
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          {flags.length === 0 ? (
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Inclusive language check passed — zero biased phrases detected.
            </div>
          ) : (
            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                {flags.length} Inclusive Wording Suggestion
                {flags.length > 1 ? "s" : ""}
              </p>

              <div className="space-y-1.5">
                {flags.map((flag, idx) => (
                  <div
                    key={`${flag.rule}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-100 bg-amber-50/50 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div>
                        <span
                          className={`mr-1.5 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            flag.severity === "HIGH"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {flag.severity}
                        </span>

                        <span className="font-bold text-slate-800">
                          "{flag.matched}"
                        </span>

                        <span className="ml-1.5 text-slate-600">
                          — {flag.message}
                        </span>
                      </div>

                      {flag.suggestion && (
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                          {flag.suggestion}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFlaggedPhrase(flag)}
                      className="cursor-pointer rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
