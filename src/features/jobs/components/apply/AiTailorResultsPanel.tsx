import React from "react";
import { Check, Copy, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import type { TailoredApplicationResult } from "@/services/applicationAiService";

interface Props {
  result: TailoredApplicationResult;
  onUseCoverLetter: (text: string) => void;
}

export const AiTailorResultsPanel: React.FC<Props> = ({
  result,
  onUseCoverLetter,
}) => {
  const copyText = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} copied`);
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 text-xs">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <p className="font-bold text-slate-900">Draft Cover Letter</p>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              onUseCoverLetter(result.coverLetter);
              toast.success("Cover letter inserted into your application!");
            }}
            className="h-8 cursor-pointer rounded-lg px-3 text-[11px] font-semibold"
          >
            <Check className="mr-1 h-3.5 w-3.5" /> Insert Cover Letter
          </Button>
        </div>
        <p className="whitespace-pre-line rounded-lg bg-slate-50 p-3 leading-relaxed text-slate-700">
          {result.coverLetter}
        </p>
      </div>

      {result.tailoredHeadline && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-indigo-100 bg-indigo-50/50 px-3 py-2">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wide text-indigo-600">
              Tailored Resume Headline
            </span>
            <p className="truncate font-semibold text-slate-900">
              {result.tailoredHeadline}
            </p>
          </div>
          <button
            type="button"
            onClick={() => copyText(result.tailoredHeadline, "Headline")}
            className="shrink-0 cursor-pointer rounded-md p-1.5 text-slate-500 hover:bg-white hover:text-indigo-600"
            title="Copy headline"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {(result.matchedKeywords.length > 0 ||
        result.missingKeywords.length > 0) && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <p className="mb-1.5 font-semibold text-emerald-700">
              Matched ATS Keywords ({result.matchedKeywords.length})
            </p>
            <div className="flex flex-wrap gap-1">
              {result.matchedKeywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 font-semibold text-amber-700">
              Missing Keywords to Highlight ({result.missingKeywords.length})
            </p>
            <div className="flex flex-wrap gap-1">
              {result.missingKeywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {result.bulletRewrites.length > 0 && (
        <div className="space-y-2">
          <p className="flex items-center gap-1 font-semibold text-slate-800">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            Suggested Resume Bullet Tweaks
          </p>
          {result.bulletRewrites.map((b, idx) => (
            <div
              key={idx}
              className="flex items-start justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 p-2.5"
            >
              <div className="space-y-0.5">
                <p className="text-[10px] font-bold uppercase text-slate-400">
                  {b.section} · {b.originalHint}
                </p>
                <p className="leading-relaxed text-slate-700">
                  {b.tailoredBullet}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyText(b.tailoredBullet, "Bullet")}
                className="shrink-0 cursor-pointer rounded-md p-1 text-slate-400 hover:bg-white hover:text-indigo-600"
                title="Copy bullet"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
