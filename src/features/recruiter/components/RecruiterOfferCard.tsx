import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgeCheck,
  Calendar,
  FileSignature,
  Loader2,
  MapPin,
  Send,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { offerService, type SendOfferPayload } from "@/services/offerService";
import { getErrorMessage } from "@/lib/errors";
import { OfferAcceptancePredictorCard } from "./OfferAcceptancePredictorCard";
import { RecruiterReferenceCard } from "@/features/reference/RecruiterReferenceCard";

interface RecruiterOfferCardProps {
  applicationId: number;
  status: string;
}

const defaultDate = (daysAhead: number) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
};

export const RecruiterOfferCard: React.FC<RecruiterOfferCardProps> = ({
  applicationId,
  status,
}) => {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [offeredCtc, setOfferedCtc] = useState("₹12,00,000 / year");
  const [joiningDate, setJoiningDate] = useState(defaultDate(30));
  const [workLocation, setWorkLocation] = useState("Bengaluru (Hybrid)");
  const [employmentType, setEmploymentType] = useState("Full-time");
  const [expiresAt, setExpiresAt] = useState(defaultDate(7));
  const [termsNotes, setTermsNotes] = useState("");

  const canManage = ["INTERVIEW", "OFFER", "HIRED"].includes(
    status.toUpperCase(),
  );
  const queryKey = ["recruiter", "offer", applicationId];

  const { data: offer, isLoading } = useQuery({
    queryKey,
    queryFn: () => offerService.getForRecruiter(applicationId),
    enabled: canManage,
  });

  const sendMutation = useMutation({
    mutationFn: (payload: SendOfferPayload) =>
      offerService.sendOrRevise(applicationId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
      void queryClient.invalidateQueries({ queryKey: ["recruiter"] });
      window.dispatchEvent(new CustomEvent("hiresphere:realtime-sync"));
      toast.success("Official offer sent to candidate");
      setShowForm(false);
    },

    onError: (err) => toast.error(getErrorMessage(err, "Failed to send offer")),
  });

  const revokeMutation = useMutation({
    mutationFn: () => offerService.revoke(applicationId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
      void queryClient.invalidateQueries({ queryKey: ["recruiter"] });
      window.dispatchEvent(new CustomEvent("hiresphere:realtime-sync"));
      toast.info("Offer revoked");
    },

    onError: (err) =>
      toast.error(getErrorMessage(err, "Failed to revoke offer")),
  });

  if (!canManage) return null;

  const openEditForm = () => {
    if (offer) {
      setOfferedCtc(offer.offeredCtc);
      setJoiningDate(offer.joiningDate);
      setWorkLocation(offer.workLocation);
      setEmploymentType(offer.employmentType);
      setExpiresAt(offer.expiresAt);
      setTermsNotes(offer.termsNotes ?? "");
    }
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMutation.mutate({
      offeredCtc,
      joiningDate,
      workLocation,
      employmentType,
      expiresAt,
      termsNotes: termsNotes.trim() || undefined,
    });
  };

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileSignature className="h-4 w-4 text-primary-600" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Digital Job Offer
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {offer && (
            <button
              type="button"
              onClick={() =>
                void offerService.downloadPdf("recruiter", applicationId)
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Download {offer.status === "ACCEPTED" ? "Signed " : ""}Offer
              Letter (PDF)
            </button>
          )}

          {!showForm &&
            offer?.status !== "ACCEPTED" &&
            status.toUpperCase() !== "HIRED" && (
              <button
                type="button"
                onClick={openEditForm}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-700"
              >
                <Send className="h-3 w-3" />
                {offer ? "Revise Offer" : "Send Offer"}
              </button>
            )}
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 py-2 text-xs text-slate-400">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Checking offer
          status...
        </div>
      ) : showForm ? (
        <form onSubmit={handleSubmit} className="space-y-3 pt-1">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-semibold text-slate-600">
                Offered CTC / Pay
              </label>
              <input
                required
                value={offeredCtc}
                onChange={(e) => setOfferedCtc(e.target.value)}
                className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-primary-500"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-600">
                Employment Type
              </label>
              <input
                required
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
                className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-primary-500"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-600">
                Joining Date
              </label>
              <input
                type="date"
                required
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
                className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-primary-500"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-600">
                Offer Valid Until
              </label>
              <input
                type="date"
                required
                min={defaultDate(0)}
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-600">
              Work Location
            </label>
            <input
              required
              value={workLocation}
              onChange={(e) => setWorkLocation(e.target.value)}
              className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-primary-500"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-600">
              Terms & Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={termsNotes}
              onChange={(e) => setTermsNotes(e.target.value)}
              placeholder="Probation period, signing bonus, laptop/remote benefits..."
              className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-primary-500"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="cursor-pointer rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sendMutation.isPending}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
            >
              {sendMutation.isPending && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              Send Official Offer
            </button>
          </div>
        </form>
      ) : offer ? (
        <div className="space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-extrabold text-slate-900">
              {offer.offeredCtc}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                offer.status === "ACCEPTED"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : offer.status === "DECLINED" || offer.status === "REVOKED"
                    ? "border-red-200 bg-red-50 text-red-700"
                    : "border-primary-200 bg-primary-50 text-primary-700"
              }`}
            >
              {offer.expired ? "EXPIRED" : offer.status}
            </span>
          </div>

          <div className="flex flex-wrap gap-3 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" /> Joining: {offer.joiningDate}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> {offer.workLocation}
            </span>
          </div>

          {offer.status === "ACCEPTED" && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-emerald-800">
              <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Digitally signed by <strong>{offer.signedName}</strong>
              </span>
            </div>
          )}

          {offer.status === "DECLINED" && offer.declineReason && (
            <p className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-red-700">
              <strong>Decline reason:</strong> {offer.declineReason}
            </p>
          )}

          {offer.status === "SENT" && (
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-slate-400">
                Valid until {offer.expiresAt}
              </span>
              <button
                type="button"
                disabled={revokeMutation.isPending}
                onClick={() => revokeMutation.mutate()}
                className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-red-600 hover:underline"
              >
                <XCircle className="h-3.5 w-3.5" /> Revoke
              </button>
            </div>
          )}
        </div>
      ) : (
        <p className="text-xs text-slate-500">
          Send a formal digital offer so the candidate can review terms and
          digitally sign in-app.
        </p>
      )}

      <OfferAcceptancePredictorCard applicationId={applicationId} />
      <RecruiterReferenceCard applicationId={applicationId} />
    </div>
  );
};
