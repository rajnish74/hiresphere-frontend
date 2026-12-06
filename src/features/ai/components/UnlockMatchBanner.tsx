import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, X } from "lucide-react";

interface Props {
  visible: boolean;
}

export const UnlockMatchBanner: React.FC<Props> = ({ visible }) => {
  const [dismissed, setDismissed] = useState(false);

  if (!visible || dismissed) return null;

  return (
    <div className="mb-4 flex items-center justify-between gap-4 rounded-2xl border border-primary-200/80 bg-primary-50/50 px-4 py-3.5">
      <div className="flex items-start gap-3 min-w-0">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-600 text-white shadow-2xs">
          <Sparkles className="h-4 w-4" />
        </div>
        <div className="min-w-0 space-y-0.5">
          <p className="text-xs font-bold text-slate-900">
            Unlock instant AI Match % on every job
          </p>
          <p className="text-xs text-slate-600 leading-relaxed">
            Add your skills or upload your resume so HireSphere can calculate
            your fit score and highlight matching roles automatically.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Link
          to="/profile"
          className="inline-flex items-center gap-1 rounded-xl bg-primary-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-700 transition-colors"
        >
          Add skills
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss banner"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-primary-100/60 hover:text-slate-600 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
