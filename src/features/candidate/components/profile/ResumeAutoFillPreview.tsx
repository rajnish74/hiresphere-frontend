import React from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { ParsedResumeProfile } from "@/services/resumeParserService";
import type {
  AutoFillSectionKey,
  AutoFillSelection,
} from "./resumeAutoFillMapper";

interface ResumeAutoFillPreviewProps {
  parsed: ParsedResumeProfile;
  selected: AutoFillSelection;
  applying: boolean;
  onToggle: (key: AutoFillSectionKey) => void;
  onApply: () => void;
  onDiscard: () => void;
}

export const ResumeAutoFillPreview: React.FC<ResumeAutoFillPreviewProps> = ({
  parsed,
  selected,
  applying,
  onToggle,
  onApply,
  onDiscard,
}) => {
  const rows: {
    key: AutoFillSectionKey;
    title: string;
    summary: string;
    show: boolean;
  }[] = [
    {
      key: "basic",
      title: "Basic Info",
      summary:
        [parsed.headline, parsed.location].filter(Boolean).join(" · ") ||
        "Headline & summary",
      show: true,
    },
    {
      key: "skills",
      title: `Skills (${parsed.skills.length})`,
      summary:
        parsed.skills.slice(0, 10).join(", ") +
        (parsed.skills.length > 10 ? "..." : ""),
      show: parsed.skills.length > 0,
    },
    {
      key: "experience",
      title: `Experience (${parsed.experience.length})`,
      summary: parsed.experience
        .map((e) => `${e.title} @ ${e.company}`)
        .join(" · "),
      show: parsed.experience.length > 0,
    },
    {
      key: "education",
      title: `Education (${parsed.education.length})`,
      summary: parsed.education
        .map((e) => `${e.degree} — ${e.institution}`)
        .join(" · "),
      show: parsed.education.length > 0,
    },
    {
      key: "projects",
      title: `Projects (${parsed.projects.length})`,
      summary: parsed.projects.map((p) => p.title).join(" · "),
      show: parsed.projects.length > 0,
    },
  ];

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          Parsed {parsed.resumeName} ({parsed.contactDetailsRemoved} PII item(s)
          redacted)
        </p>
        <button
          type="button"
          onClick={onDiscard}
          className="cursor-pointer text-xs font-semibold text-slate-400 hover:text-slate-600"
        >
          Discard
        </button>
      </div>

      <div className="space-y-2 text-xs text-slate-700">
        {rows
          .filter((r) => r.show)
          .map((row) => (
            <label
              key={row.key}
              className="flex cursor-pointer items-start gap-2"
            >
              <input
                type="checkbox"
                checked={selected[row.key]}
                onChange={() => onToggle(row.key)}
                className="mt-0.5"
              />
              <span>
                <strong>{row.title}</strong>
                <span className="block text-slate-500">{row.summary}</span>
              </span>
            </label>
          ))}
      </div>

      <div className="pt-2">
        <Button
          type="button"
          size="sm"
          onClick={onApply}
          disabled={applying}
          className="cursor-pointer rounded-xl text-xs font-semibold"
        >
          {applying ? (
            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
          ) : (
            <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
          )}
          {applying ? "Saving to Profile..." : "Apply Selected to Profile"}
        </Button>
      </div>
    </div>
  );
};
