import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Database,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import {
  recruiterRagService,
  type RagAskResponseDto,
} from "@/services/recruiterRagService";
import { getErrorMessage } from "@/lib/errors";
import { RagMarkdownAnswer } from "./RagMarkdownAnswer";

const SAMPLE_PROMPTS = [
  "Compare top 3 backend applicants with Java, Spring Boot, or Kafka skills",
  "Who is the strongest candidate for Python, SQL, or Data Engineering?",
  "Summarize strengths and skill gaps of our recent applicants",
];

export const RecruiterRagCopilotCard: React.FC = () => {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<RagAskResponseDto | null>(null);

  const statusQ = useQuery({
    queryKey: ["recruiter", "rag", "status"],
    queryFn: recruiterRagService.getStatus,
  });

  const syncMutation = useMutation({
    mutationFn: recruiterRagService.syncIndex,
    onSuccess: (res) => {
      toast.success(
        `Indexed ${res.indexedApplicants} applicant(s) using ${res.embeddingModel}`,
      );
      qc.invalidateQueries({ queryKey: ["recruiter", "rag", "status"] });
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not sync RAG index.")),
  });

  const askMutation = useMutation({
    mutationFn: (q: string) => recruiterRagService.ask(q, 5),
    onSuccess: (res) => setResult(res),
    onError: (err) =>
      toast.error(getErrorMessage(err, "RAG Copilot request failed.")),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    askMutation.mutate(question.trim());
  };

  return (
    <section className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 via-white to-violet-50/50 p-5 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              AI Applicant RAG Copilot
            </h2>
            <p className="text-[11px] text-slate-500">
              Semantic vector search + PII-redacted grounded answers strictly
              from your workspace&apos;s applicants.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-bold text-indigo-700">
            <Database className="h-3 w-3" />
            {statusQ.data?.indexedDocuments ?? 0} indexed
          </span>
          <button
            type="button"
            disabled={syncMutation.isPending}
            onClick={() => syncMutation.mutate()}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${syncMutation.isPending ? "animate-spin" : ""}`}
            />
            {syncMutation.isPending ? "Indexing..." : "Sync Index"}
          </button>
        </div>
      </div>

      {/* Prompt Input */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask anything about your applicants (e.g. Compare top 3 Java + Kafka candidates)..."
          className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!question.trim() || askMutation.isPending}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {askMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-3.5 w-3.5" />
          )}
          <span>
            {askMutation.isPending ? "Searching..." : "Ask RAG Copilot"}
          </span>
        </button>
      </form>

      {/* Quick Prompt Chips */}
      <div className="flex flex-wrap gap-1.5">
        {SAMPLE_PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => {
              setQuestion(p);
              askMutation.mutate(p);
            }}
            className="cursor-pointer rounded-full border border-indigo-200/80 bg-white px-3 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Grounded Response + Retrieved Evidence Cards */}
      {result && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600">
              {result.aiGrounded
                ? "Grounded Gemini RAG Answer"
                : "Semantic Vector Match Results"}
            </span>
            <span className="font-mono text-[10px] text-slate-400">
              Model: {result.embeddingModel}
            </span>
          </div>

          <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-700">
            <RagMarkdownAnswer text={result.answer} />
          </p>

          {result.sources.length > 0 && (
            <div className="space-y-2 border-t border-slate-100 pt-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Retrieved Applicant Evidence ({result.sources.length})
              </p>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {result.sources.map((src) => (
                  <div
                    key={src.applicationId}
                    className="flex items-start justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-xs font-bold text-slate-900">
                          #{src.applicationId} · {src.candidateName}
                        </p>
                        <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          {src.similarityPercent}% match
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
                        {src.jobTitle}
                      </p>
                    </div>
                    {src.jobId && (
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/recruiter/jobs/${src.jobId}/pipeline`)
                        }
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2 py-1 text-[10px] font-bold text-indigo-700 hover:bg-indigo-50"
                      >
                        Pipeline <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
