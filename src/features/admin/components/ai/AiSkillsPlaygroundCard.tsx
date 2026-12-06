import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { adminService } from "@/services/adminService";
import { getErrorMessage } from "@/lib/errors";

export const AiSkillsPlaygroundCard: React.FC<{ onSuccess?: () => void }> = ({
  onSuccess,
}) => {
  const [text, setText] = useState(
    "Backend engineer experienced in Java 21, Spring Boot, PostgreSQL, Redis, Docker, and Kafka.",
  );

  const preview = useMutation({
    mutationFn: () => adminService.previewAiSkills(text.trim()),
    onSuccess: () => onSuccess?.(),
    onError: (err) =>
      toast.error("Preview failed", { description: getErrorMessage(err) }),
  });

  const result = preview.data?.data;

  return (
    <Card className="space-y-4 p-5">
      <div>
        <h2 className="text-sm font-bold text-slate-900">
          Skills Extraction Playground
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Test the live AI skill extractor & keyword fallback on sample resume
          or job text.
        </p>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        maxLength={20000}
        className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
        placeholder="Paste sample resume or job description text..."
      />

      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] text-slate-400">
          {text.trim().length.toLocaleString()} / 20,000 chars
        </span>
        <Button
          size="sm"
          disabled={!text.trim() || preview.isPending}
          onClick={() => preview.mutate()}
          className="h-9 cursor-pointer rounded-xl px-4 text-xs font-bold"
        >
          {preview.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          Run Extraction
        </Button>
      </div>

      {result && (
        <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 font-bold text-primary-700">
              Source: {result.source}
            </span>
            {result.cached && (
              <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-medium text-slate-600">
                Cached
              </span>
            )}
            <span className="text-slate-500">
              {result.latencyMs}ms · {result.promptTokens + result.outputTokens}{" "}
              tokens
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {result.skills.map((s) => (
              <span
                key={s}
                className="rounded-lg border border-primary-200 bg-white px-2.5 py-1 text-xs font-semibold text-primary-700"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};
