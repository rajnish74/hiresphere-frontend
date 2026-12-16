import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Send,
  Star,
  ThumbsDown,
  ThumbsUp,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { referenceService } from "@/services/referenceService";

interface RecruiterReferenceCardProps {
  applicationId: number;
}

const RELATIONSHIPS = [
  "Past Manager",
  "Tech Lead",
  "Internship Mentor",
  "Peer",
  "Professor / Guide",
] as const;

export const RecruiterReferenceCard: React.FC<RecruiterReferenceCardProps> = ({
  applicationId,
}) => {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [refereeName, setRefereeName] = useState("");
  const [refereeEmail, setRefereeEmail] = useState("");
  const [relationship, setRelationship] = useState<string>("Past Manager");

  const queryKey = ["recruiter", "references", applicationId];
  const { data: references = [], isLoading } = useQuery({
    queryKey,
    queryFn: () => referenceService.listForRecruiter(applicationId),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      referenceService.createRequest(applicationId, {
        refereeName: refereeName.trim(),
        refereeEmail: refereeEmail.trim(),
        relationship,
      }),
    onSuccess: () => {
      setRefereeName("");
      setRefereeEmail("");
      setShowForm(false);
      void queryClient.invalidateQueries({ queryKey });
      toast.success("Reference request sent! Check Mailpit or copy link.");
    },
    onError: () =>
      toast.error("Could not send request (check email or duplicates)."),
  });

  const copyLink = async (token: string) => {
    const url = `${window.location.origin}/references/${token}`;
    await navigator.clipboard.writeText(url);
    toast.success("One-time reference link copied!");
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-extrabold text-slate-900">
            Reference Checks ({references.length})
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="text-xs font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
        >
          {showForm ? "Cancel" : "+ Request Reference"}
        </button>
      </div>

      {showForm && (
        <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={refereeName}
              onChange={(e) => setRefereeName(e.target.value)}
              placeholder="Referee name (e.g. Amit Verma)"
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
            />
            <input
              type="email"
              value={refereeEmail}
              onChange={(e) => setRefereeEmail(e.target.value)}
              placeholder="referee@company.com"
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {RELATIONSHIPS.map((rel) => (
              <button
                key={rel}
                type="button"
                onClick={() => setRelationship(rel)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                  relationship === rel
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {rel}
              </button>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={
                createMutation.isPending ||
                !refereeName.trim() ||
                !refereeEmail.trim()
              }
              onClick={() => createMutation.mutate()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
            >
              {createMutation.isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              Send Request
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="py-3 flex justify-center">
          <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
        </div>
      ) : references.length === 0 ? (
        <p className="text-[11px] text-slate-500">
          No reference checks requested yet. Send a 60-second link to a past
          manager or mentor.
        </p>
      ) : (
        <div className="space-y-2">
          {references.map((ref) => (
            <div
              key={ref.id}
              className="rounded-xl bg-white border border-slate-200/90 p-3 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-extrabold text-slate-900">
                    {ref.refereeName}{" "}
                    <span className="font-medium text-slate-500">
                      · {ref.relationship}
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {ref.refereeEmail}
                  </p>
                </div>

                {ref.status === "COMPLETED" ? (
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-bold">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {ref.overallRating?.toFixed(1)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        ref.wouldRehire
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {ref.wouldRehire ? (
                        <ThumbsUp className="w-3 h-3" />
                      ) : (
                        <ThumbsDown className="w-3 h-3" />
                      )}
                      {ref.wouldRehire ? "Would Rehire" : "No Rehire"}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold">
                      <Clock className="w-3 h-3" />
                      {ref.status}
                    </span>
                    {ref.status === "PENDING" && (
                      <button
                        type="button"
                        onClick={() => void copyLink(ref.token)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-semibold text-slate-700 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" /> Copy Link
                      </button>
                    )}
                  </div>
                )}
              </div>

              {ref.status === "COMPLETED" && (
                <div className="space-y-1.5 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                  <div className="flex flex-wrap gap-2 text-[10px] font-bold text-slate-500">
                    <span>Technical: {ref.technicalRating}/5</span>
                    <span>Teamwork: {ref.teamworkRating}/5</span>
                    <span>Ownership: {ref.ownershipRating}/5</span>
                    <span>Communication: {ref.communicationRating}/5</span>
                  </div>
                  {ref.strengths && (
                    <p className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Strengths:</strong> {ref.strengths}
                      </span>
                    </p>
                  )}
                  {ref.growthAreas && (
                    <p className="text-slate-500">
                      <strong>Growth areas:</strong> {ref.growthAreas}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
