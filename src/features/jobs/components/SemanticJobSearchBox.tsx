import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Search,
  Loader2,
  ArrowUpRight,
  X,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { semanticSearchService } from "@/services/semanticSearchService";
import { getErrorMessage } from "@/lib/errors";
import type { SemanticJobResultDTO } from "@/types/semanticSearch";

const SAMPLE_PROMPTS = [
  "distributed backend microservices",
  "frontend react ui internship",
  "cloud devops containers",
];

function matchBadgeClass(score: number): string {
  if (score >= 60) return "bg-emerald-50 border-emerald-200 text-emerald-700";
  if (score >= 45) return "bg-amber-50 border-amber-200 text-amber-700";
  return "bg-slate-100 border-slate-200 text-slate-600";
}

export const SemanticJobSearchBox: React.FC = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SemanticJobResultDTO[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const runSearch = async (text: string) => {
    const clean = text.trim();
    if (clean.length < 2) {
      toast.warning("Describe the role or skills you are looking for.");
      return;
    }
    setQuery(clean);
    setIsSearching(true);
    try {
      const data = await semanticSearchService.search(clean, 6);
      const relevant = data.filter((r) => r.hybridScorePct >= 40);
      setResults(relevant.length > 0 ? relevant : data.slice(0, 3));
    } catch (err) {
      toast.error(getErrorMessage(err, "AI search failed."));
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runSearch(query);
  };

  return (
    <section className="mt-4 rounded-2xl border border-primary-200/80 bg-gradient-to-r from-primary-50/40 via-white to-violet-50/30 p-4 space-y-3 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-primary-600 text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs font-bold text-slate-900">
              AI Smart Job Search
            </h2>
            <p className="text-[11px] text-slate-500">
              Describe your ideal role in plain English — finds matching jobs
              beyond exact keywords.
            </p>
          </div>
        </div>

        {results && (
          <button
            type="button"
            onClick={() => {
              setResults(null);
              setQuery("");
            }}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" /> Clear results
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Describe what you're looking for (e.g. 'Java microservices backend role')..."
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <Button
          type="submit"
          size="sm"
          disabled={isSearching}
          className="h-10 rounded-xl px-4 text-xs font-semibold cursor-pointer shrink-0"
        >
          {isSearching ? (
            <>
              <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
              Finding Matches...
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              AI Search
            </>
          )}
        </Button>
      </form>

      {!results && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
            Try:
          </span>
          {SAMPLE_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              disabled={isSearching}
              onClick={() => void runSearch(p)}
              className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-primary-300 hover:text-primary-700 cursor-pointer transition-colors disabled:opacity-50"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {results && (
        <div className="space-y-2.5 pt-2 border-t border-slate-200/70">
          <p className="text-[11px] text-slate-500">
            Top <strong className="text-slate-800">{results.length}</strong>{" "}
            AI-matched roles for &ldquo;{query}&rdquo;
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {results.map((item) => (
              <Link
                key={item.jobId}
                to={`/jobs/${item.jobId}`}
                className="group block rounded-xl border border-slate-200/80 bg-white p-3.5 space-y-2 shadow-2xs transition hover:border-primary-400 hover:bg-primary-50/20 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-slate-900 group-hover:text-primary-600 inline-flex items-center gap-1">
                      {item.title}
                      <ArrowUpRight className="w-3 h-3 shrink-0" />
                    </span>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <span>{item.companyName}</span>
                      <span>·</span>
                      <MapPin className="w-3 h-3" />
                      <span>{item.location}</span>
                    </p>
                  </div>

                  <span
                    className={`rounded-lg border px-2 py-1 text-[11px] font-extrabold shrink-0 ${matchBadgeClass(item.hybridScorePct)}`}
                  >
                    {item.hybridScorePct}% match
                  </span>
                </div>

                {item.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {item.skills.slice(0, 5).map((s) => (
                      <span
                        key={s}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
