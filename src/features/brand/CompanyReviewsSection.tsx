import React, { useState } from "react";
import { Star, ShieldCheck, ThumbsUp, Trash2, PenSquare } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import {
  brandService,
  type CompanyReview,
  type ReviewSummary,
} from "@/services/brandService";
import { ReviewWriteForm } from "./ReviewWriteForm";

interface CompanyReviewsSectionProps {
  companyId: number;
  companyName: string;
  summary: ReviewSummary;
  reviews: CompanyReview[];
  onRefresh: () => void;
}

export const CompanyReviewsSection: React.FC<CompanyReviewsSectionProps> = ({
  companyId,
  companyName,
  summary,
  reviews,
  onRefresh,
}) => {
  const { user } = useAuth();
  const isCandidate = user?.role === "CANDIDATE";
  const myReview = reviews.find((r) => r.mine) ?? null;

  const [formOpen, setFormOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    try {
      setBusy(true);
      await brandService.deleteCandidateReview(companyId);
      toast.success("Your review was deleted");
      onRefresh();
    } catch {
      toast.error("Could not delete review");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Verified Reviews & Ratings
          </h2>
          <p className="text-xs text-slate-500">
            Honest feedback from applicants & verified hires
          </p>
        </div>
        {isCandidate && (
          <button
            type="button"
            onClick={() => setFormOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <PenSquare className="h-3.5 w-3.5" />
            {myReview ? "Edit Your Review" : "Write a Review"}
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-5">
        <div className="col-span-2 sm:col-span-1">
          <div className="flex items-center gap-1.5 text-3xl font-bold text-slate-900">
            <Star className="h-6 w-6 fill-amber-400 text-amber-400" />
            {summary.totalReviews > 0 ? summary.averageOverall.toFixed(1) : "—"}
          </div>
          <div className="text-xs text-slate-500">
            {summary.totalReviews} reviews
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Recommend</div>
          <div className="mt-1 inline-flex items-center gap-1 text-lg font-bold text-emerald-600">
            <ThumbsUp className="h-4 w-4" />{" "}
            {summary.totalReviews > 0 ? `${summary.recommendPercent}%` : "—"}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Interview</div>
          <div className="mt-1 text-lg font-bold text-slate-800">
            {summary.averageInterview || "—"}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Culture</div>
          <div className="mt-1 text-lg font-bold text-slate-800">
            {summary.averageCulture || "—"}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Compensation</div>
          <div className="mt-1 text-lg font-bold text-slate-800">
            {summary.averageCompensation || "—"}
          </div>
        </div>
      </div>

      {formOpen && isCandidate && (
        <ReviewWriteForm
          companyId={companyId}
          companyName={companyName}
          existing={myReview}
          onSaved={() => {
            setFormOpen(false);
            onRefresh();
          }}
        />
      )}

      <div className="space-y-3">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{" "}
                  {rev.overallRating}.0
                </span>
                <h3 className="text-sm font-bold text-slate-900">
                  {rev.headline}
                </h3>
                {rev.reviewerBadge !== "COMMUNITY" && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      rev.reviewerBadge === "VERIFIED_HIRE"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    <ShieldCheck className="h-3 w-3" />
                    {rev.reviewerBadge === "VERIFIED_HIRE"
                      ? "Verified Hire"
                      : "Verified Applicant"}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>
                  {rev.authorName}
                  {rev.roleTitle ? ` · ${rev.roleTitle}` : ""}
                </span>
                {rev.mine && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDelete()}
                    title="Delete my review"
                    className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-emerald-50/50 p-3 text-slate-700">
                <div className="font-semibold text-emerald-700">Pros</div>
                <p className="mt-1">{rev.pros}</p>
              </div>
              <div className="rounded-xl bg-rose-50/50 p-3 text-slate-700">
                <div className="font-semibold text-rose-700">Cons</div>
                <p className="mt-1">{rev.cons}</p>
              </div>
            </div>

            {rev.recruiterReply && (
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3.5 text-xs text-slate-700">
                <div className="font-semibold text-indigo-700">
                  Response from {companyName}
                </div>
                <p className="mt-1">{rev.recruiterReply}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};
