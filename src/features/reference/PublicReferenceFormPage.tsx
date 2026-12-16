import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { toast } from "sonner";
import { referenceService } from "@/services/referenceService";
import { StarRatingRow } from "./StarRatingRow";

export const PublicReferenceFormPage: React.FC = () => {
  const { token = "" } = useParams<{ token: string }>();

  const [technicalRating, setTechnicalRating] = useState(5);
  const [teamworkRating, setTeamworkRating] = useState(5);
  const [ownershipRating, setOwnershipRating] = useState(5);
  const [communicationRating, setCommunicationRating] = useState(5);
  const [wouldRehire, setWouldRehire] = useState(true);
  const [strengths, setStrengths] = useState("");
  const [growthAreas, setGrowthAreas] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const {
    data: form,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["public-reference-form", token],
    queryFn: () => referenceService.getPublicForm(token),
    enabled: Boolean(token),
    retry: false,
  });

  const submitMutation = useMutation({
    mutationFn: () =>
      referenceService.submitPublicForm(token, {
        technicalRating,
        teamworkRating,
        ownershipRating,
        communicationRating,
        wouldRehire,
        strengths: strengths.trim(),
        growthAreas: growthAreas.trim() || undefined,
      }),
    onSuccess: () => {
      setSubmitted(true);
      toast.success("Reference submitted — thank you!");
    },
    onError: () =>
      toast.error("Could not submit reference. Please check your input."),
  });

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
        <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
        Loading secure reference form...
      </div>
    );
  }

  if (isError || !form) {
    return (
      <div className="max-w-lg mx-auto my-16 bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
        <h1 className="text-lg font-extrabold text-slate-900">
          Invalid Reference Link
        </h1>
        <p className="text-sm text-slate-500">
          This reference check link could not be found. Please check the URL
          from your email.
        </p>
      </div>
    );
  }

  if (submitted || form.status === "COMPLETED") {
    return (
      <div className="max-w-lg mx-auto my-16 bg-white rounded-2xl border border-emerald-200 p-8 text-center space-y-3 shadow-xs">
        <CheckCircle2 className="w-11 h-11 text-emerald-600 mx-auto" />
        <h1 className="text-xl font-extrabold text-slate-900">
          Reference Submitted — Thank You!
        </h1>
        <p className="text-sm text-slate-600">
          Your verified feedback for <strong>{form.candidateName}</strong> has
          been securely shared with <strong>{form.companyName}</strong>. This
          one-time link is now closed.
        </p>
      </div>
    );
  }

  if (form.status === "EXPIRED") {
    return (
      <div className="max-w-lg mx-auto my-16 bg-white rounded-2xl border border-amber-200 p-8 text-center space-y-3">
        <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
        <h1 className="text-lg font-extrabold text-slate-900">
          Reference Link Expired
        </h1>
        <p className="text-sm text-slate-500">
          This link for {form.candidateName} has expired. Please ask{" "}
          {form.companyName} to send a fresh invite.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto my-8 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="bg-slate-900 text-white px-6 sm:px-8 py-6 space-y-1.5">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" />
          Verified Reference Request · {form.companyName}
        </div>
        <h1 className="text-xl sm:text-2xl font-black tracking-tight">
          Reference for {form.candidateName}
        </h1>
        <p className="text-xs sm:text-sm text-slate-300">
          Role: <strong>{form.jobTitle}</strong> · Requested from{" "}
          <strong>{form.refereeName}</strong> ({form.relationship})
        </p>
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2">
            Performance Ratings (1–5 Stars)
          </h2>
          <div className="rounded-2xl border border-slate-200 px-4 py-1">
            <StarRatingRow
              label="Technical Execution"
              value={technicalRating}
              onChange={setTechnicalRating}
            />
            <StarRatingRow
              label="Teamwork & Collaboration"
              value={teamworkRating}
              onChange={setTeamworkRating}
            />
            <StarRatingRow
              label="Ownership & Reliability"
              value={ownershipRating}
              onChange={setOwnershipRating}
            />
            <StarRatingRow
              label="Communication Clarity"
              value={communicationRating}
              onChange={setCommunicationRating}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-400">
            Would you work with or rehire {form.candidateName}?
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setWouldRehire(true)}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                wouldRehire
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <ThumbsUp className="w-4 h-4" /> Yes, Definitely
            </button>
            <button
              type="button"
              onClick={() => setWouldRehire(false)}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                !wouldRehire
                  ? "bg-rose-600 text-white border-rose-600"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <ThumbsDown className="w-4 h-4" /> No / Hesitant
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Key Strengths &amp; Impact (Required, min 10 chars)
            </label>
            <textarea
              rows={3}
              value={strengths}
              onChange={(e) => setStrengths(e.target.value)}
              placeholder="What stood out about working with this candidate?"
              className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Growth Areas / Coaching Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={growthAreas}
              onChange={(e) => setGrowthAreas(e.target.value)}
              placeholder="Any areas where a new manager can best support them?"
              className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <button
          type="button"
          disabled={submitMutation.isPending || strengths.trim().length < 10}
          onClick={() => submitMutation.mutate()}
          className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-extrabold shadow-sm cursor-pointer"
        >
          {submitMutation.isPending && (
            <Loader2 className="w-4 h-4 animate-spin" />
          )}
          Submit Verified Reference
        </button>
      </div>
    </div>
  );
};

export default PublicReferenceFormPage;
