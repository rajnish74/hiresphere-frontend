import React, { useRef } from "react";
import { FileText, Loader2, Sparkles, Upload } from "lucide-react";

interface TranscriptInputPanelProps {
  transcript: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  hasExisting: boolean;
}

const SAMPLE_TRANSCRIPT = `Interviewer: Walk me through a high-throughput backend service you designed recently.
Candidate: I built a webhook delivery service in Spring Boot and PostgreSQL with Redis rate limiting. We used HMAC-SHA256 signing and exponential backoff retries for failed endpoints.
Interviewer: How did you handle duplicate deliveries or idempotency?
Candidate: Every event carried a deterministic delivery UUID in the header, and consumers verified signatures and stored processed IDs in Redis with a 24h TTL.
Interviewer: What would you improve under 10x traffic?
Candidate: I'd decouple ingestion from HTTP delivery using Kafka or RabbitMQ partitions and add circuit breakers per tenant endpoint, though I haven't benchmarked Kafka consumer lag in production yet.`;

export const TranscriptInputPanel: React.FC<TranscriptInputPanelProps> = ({
  transcript,
  onChange,
  onSubmit,
  isSubmitting,
  hasExisting,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange(reader.result.slice(0, 30000));
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-slate-700">
          Paste Interview Transcript or Upload Captions (.txt / .vtt)
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChange(SAMPLE_TRANSCRIPT)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Load Sample
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-semibold transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload .txt / .vtt
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.vtt,.srt,text/plain"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>
      </div>

      <textarea
        rows={9}
        value={transcript}
        onChange={(e) => onChange(e.target.value)}
        maxLength={30000}
        placeholder="Paste Zoom/Google Meet transcript, WebVTT captions, or raw interview notes (min 30 characters)..."
        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white p-3.5 text-xs text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
      />

      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] text-slate-400">
          {transcript.trim().length.toLocaleString()} / 30,000 chars · WebVTT
          timestamps auto-cleaned
        </span>
        <button
          type="button"
          disabled={isSubmitting || transcript.trim().length < 30}
          onClick={onSubmit}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          {isSubmitting
            ? "Analyzing Transcript..."
            : hasExisting
              ? "Regenerate AI Debrief"
              : "Generate AI Debrief"}
        </button>
      </div>
    </div>
  );
};
