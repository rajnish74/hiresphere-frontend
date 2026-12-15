import React, { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { brandService, type CompanyReview } from "@/services/brandService";

interface ReviewWriteFormProps {
  companyId: number;
  companyName: string;
  existing: CompanyReview | null;
  onSaved: () => void;
}

const StarPicker: React.FC<{
  label: string;
  value: number;
  onChange: (v: number) => void;
}> = ({ label, value, onChange }) => (
  <div className="flex items-center justify-between gap-2">
    <span className="text-xs font-medium text-slate-600">{label}</span>
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" onClick={() => onChange(n)}>
          <Star
            className={`h-4 w-4 ${n <= value ? "fill-amber-400 text-amber-400" : "text-slate-300"}`}
          />
        </button>
      ))}
    </div>
  </div>
);

export const ReviewWriteForm: React.FC<ReviewWriteFormProps> = ({
  companyId,
  companyName,
  existing,
  onSaved,
}) => {
  const [busy, setBusy] = useState(false);
  const [anonymous, setAnonymous] = useState(existing?.anonymous ?? false);
  const [roleTitle, setRoleTitle] = useState(existing?.roleTitle ?? "");
  const [overallRating, setOverallRating] = useState(
    existing?.overallRating ?? 5,
  );
  const [interviewRating, setInterviewRating] = useState(
    existing?.interviewRating ?? 5,
  );
  const [cultureRating, setCultureRating] = useState(
    existing?.cultureRating ?? 5,
  );
  const [compensationRating, setCompensationRating] = useState(
    existing?.compensationRating ?? 4,
  );
  const [recommendsCompany, setRecommendsCompany] = useState(
    existing?.recommendsCompany ?? true,
  );
  const [headline, setHeadline] = useState(existing?.headline ?? "");
  const [pros, setPros] = useState(existing?.pros ?? "");
  const [cons, setCons] = useState(existing?.cons ?? "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBusy(true);
      await brandService.upsertCandidateReview(companyId, {
        anonymous,
        roleTitle: roleTitle.trim() || undefined,
        overallRating,
        interviewRating,
        cultureRating,
        compensationRating,
        recommendsCompany,
        headline: headline.trim(),
        pros: pros.trim(),
        cons: cons.trim(),
      });
      toast.success(existing ? "Review updated!" : "Review published!");
      onSaved();
    } catch {
      toast.error("Please fill headline (5+ chars) and pros/cons (10+ chars).");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-indigo-200 bg-indigo-50/30 p-5"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <StarPicker
          label="Overall Rating"
          value={overallRating}
          onChange={setOverallRating}
        />
        <StarPicker
          label="Interview Process"
          value={interviewRating}
          onChange={setInterviewRating}
        />
        <StarPicker
          label="Work Culture"
          value={cultureRating}
          onChange={setCultureRating}
        />
        <StarPicker
          label="Compensation"
          value={compensationRating}
          onChange={setCompensationRating}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input
          type="text"
          required
          minLength={5}
          maxLength={160}
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          placeholder="Headline (e.g., Transparent & fast engineering interviews)"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <input
          type="text"
          maxLength={120}
          value={roleTitle}
          onChange={(e) => setRoleTitle(e.target.value)}
          placeholder="Role (optional, e.g., React Frontend Intern)"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <textarea
          rows={2}
          required
          minLength={10}
          value={pros}
          onChange={(e) => setPros(e.target.value)}
          placeholder="Pros (what went well?)"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <textarea
          rows={2}
          required
          minLength={10}
          value={cons}
          onChange={(e) => setCons(e.target.value)}
          placeholder="Cons (what could be improved?)"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-4 text-xs text-slate-700">
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={recommendsCompany}
              onChange={(e) => setRecommendsCompany(e.target.checked)}
            />
            I recommend {companyName}
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
            />
            Post Anonymously
          </label>
        </div>
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {busy ? "Saving..." : existing ? "Update Review" : "Publish Review"}
        </button>
      </div>
    </form>
  );
};
