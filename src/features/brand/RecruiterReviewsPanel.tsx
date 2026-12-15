import React, { useState } from "react";
import { MessageSquareReply, Star, ShieldCheck, Send } from "lucide-react";
import type { CompanyReview } from "@/services/brandService";

interface RecruiterReviewsPanelProps {
  reviews: CompanyReview[];
  busy: boolean;
  onReply: (reviewId: number, reply: string) => Promise<void>;
}

export const RecruiterReviewsPanel: React.FC<RecruiterReviewsPanelProps> = ({
  reviews,
  busy,
  onReply,
}) => {
  const [openId, setOpenId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
      <div>
        <h2 className="text-lg font-bold text-slate-900">
          Company Reviews & Official Replies
        </h2>
        <p className="text-xs text-slate-500">
          Respond transparently to candidate and hire reviews. Reviews cannot be
          deleted to preserve platform trust.
        </p>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
          No reviews yet. Once candidates review your company on your Career
          Page, they will appear here.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-xl border border-slate-200 p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{" "}
                    {rev.overallRating}.0
                  </span>
                  <span className="text-sm font-semibold text-slate-900">
                    {rev.headline}
                  </span>
                  {rev.reviewerBadge !== "COMMUNITY" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <ShieldCheck className="h-3 w-3" />
                      {rev.reviewerBadge === "VERIFIED_HIRE"
                        ? "Verified Hire"
                        : "Verified Applicant"}
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-400">
                  {rev.authorName} ·{" "}
                  {new Date(rev.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 text-xs md:grid-cols-2">
                <div className="rounded-lg bg-emerald-50/50 p-2.5 text-slate-700">
                  <span className="font-semibold text-emerald-700">Pros:</span>{" "}
                  {rev.pros}
                </div>
                <div className="rounded-lg bg-rose-50/50 p-2.5 text-slate-700">
                  <span className="font-semibold text-rose-700">Cons:</span>{" "}
                  {rev.cons}
                </div>
              </div>

              {rev.recruiterReply ? (
                <div className="rounded-lg border border-indigo-100 bg-indigo-50/40 p-3 text-xs text-slate-700">
                  <div className="font-semibold text-indigo-700">
                    Your Official Reply
                  </div>
                  <p className="mt-1">{rev.recruiterReply}</p>
                </div>
              ) : openId === rev.id ? (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write an official, professional company response..."
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={busy || replyText.trim().length < 5}
                    onClick={async () => {
                      await onReply(rev.id, replyText.trim());
                      setReplyText("");
                      setOpenId(null);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    <Send className="h-3 w-3" /> Post Reply
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setOpenId(rev.id);
                    setReplyText("");
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
                >
                  <MessageSquareReply className="h-3.5 w-3.5" /> Reply
                  Officially
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
