import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgeCheck,
  Calendar,
  FileSignature,
  Loader2,
  MapPin,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { offerService } from "@/services/offerService";
import { getErrorMessage } from "@/lib/errors";

interface CandidateOfferCardProps {
  applicationId: number;
  candidateName?: string;
}

export const CandidateOfferCard: React.FC<CandidateOfferCardProps> = ({
  applicationId,
  candidateName = "",
}) => {
  const queryClient = useQueryClient();
  const [signedName, setSignedName] = useState(candidateName);
  const [showDecline, setShowDecline] = useState(false);
  const [declineReason, setDeclineReason] = useState("");

  const queryKey = ["candidate", "offer", applicationId];

  const { data: offer, isLoading } = useQuery({
    queryKey,
    queryFn: () => offerService.getForCandidate(applicationId),
  });

  const acceptMutation = useMutation({
    mutationFn: () => offerService.accept(applicationId, signedName.trim()),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
      void queryClient.invalidateQueries({ queryKey: ["applications"] });
      void queryClient.invalidateQueries({ queryKey: ["candidate"] });
      toast.success("Congratulations! Offer accepted and signed.");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not accept offer")),
  });

  const declineMutation = useMutation({
    mutationFn: () =>
      offerService.decline(applicationId, declineReason.trim() || undefined),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
      void queryClient.invalidateQueries({ queryKey: ["applications"] });
      void queryClient.invalidateQueries({ queryKey: ["candidate"] });
      window.dispatchEvent(new CustomEvent("hiresphere:realtime-sync"));
      toast.info("Offer declined");
      setShowDecline(false);
    },

    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not decline offer")),
  });

  if (isLoading || !offer || offer.status === "REVOKED") return null;

  return (
    <div className="space-y-3 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 via-white to-primary-50/40 p-4 shadow-2xs">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-slate-900">
              Official Job Offer
            </h4>
            <p className="text-[11px] text-slate-500">
              {offer.companyName} · {offer.employmentType}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              void offerService.downloadPdf("candidate", applicationId)
            }
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Download {offer.status === "ACCEPTED" ? "Signed " : ""}Offer Letter
            (PDF)
          </button>

          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
              offer.status === "ACCEPTED"
                ? "border-emerald-300 bg-emerald-100 text-emerald-800"
                : offer.status === "DECLINED"
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-primary-200 bg-primary-50 text-primary-700"
            }`}
          >
            {offer.expired ? "EXPIRED" : offer.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-100 bg-white p-3 text-xs">
        <div>
          <p className="text-[10px] font-semibold uppercase text-slate-400">
            Compensation
          </p>
          <p className="mt-0.5 font-extrabold text-slate-900">
            {offer.offeredCtc}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase text-slate-400">
            Joining Date
          </p>
          <p className="mt-0.5 inline-flex items-center gap-1 font-bold text-slate-800">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />{" "}
            {offer.joiningDate}
          </p>
        </div>
        <div className="col-span-2">
          <p className="text-[10px] font-semibold uppercase text-slate-400">
            Work Location
          </p>
          <p className="mt-0.5 inline-flex items-center gap-1 font-semibold text-slate-700">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />{" "}
            {offer.workLocation}
          </p>
        </div>
      </div>

      {offer.termsNotes && (
        <p className="rounded-xl border border-slate-100 bg-white/80 p-3 text-xs leading-relaxed text-slate-600">
          {offer.termsNotes}
        </p>
      )}

      {offer.status === "ACCEPTED" && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-800">
          <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            Offer digitally signed by <strong>{offer.signedName}</strong>.
            Welcome aboard!
          </span>
        </div>
      )}

      {offer.status === "DECLINED" && (
        <p className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-700">
          You declined this offer.
          {offer.declineReason ? ` Reason: ${offer.declineReason}` : ""}
        </p>
      )}

      {offer.status === "SENT" && !offer.expired && (
        <div className="space-y-2.5 border-t border-slate-200/70 pt-3">
          {!showDecline ? (
            <>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700">
                  Type your full name to digitally sign &amp; accept
                </label>
                <input
                  type="text"
                  value={signedName}
                  onChange={(e) => setSignedName(e.target.value)}
                  placeholder="Enter your full legal name"
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowDecline(true)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Decline Offer
                </button>
                <button
                  type="button"
                  disabled={!signedName.trim() || acceptMutation.isPending}
                  onClick={() => acceptMutation.mutate()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50"
                >
                  {acceptMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FileSignature className="h-3.5 w-3.5" />
                  )}
                  Sign &amp; Accept Offer
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Offer valid until {offer.expiresAt}
              </p>
            </>
          ) : (
            <div className="space-y-2">
              <textarea
                rows={2}
                value={declineReason}
                onChange={(e) => setDeclineReason(e.target.value)}
                placeholder="Optional reason (e.g. compensation expectations, another offer)..."
                className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-red-400"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowDecline(false)}
                  className="cursor-pointer rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={declineMutation.isPending}
                  onClick={() => declineMutation.mutate()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {declineMutation.isPending && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  Confirm Decline
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
