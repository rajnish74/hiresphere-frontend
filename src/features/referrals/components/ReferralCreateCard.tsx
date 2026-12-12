import React, { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { jobService } from "@/services/jobService";
import { referralService } from "@/services/referralService";
import { getErrorMessage } from "@/lib/errors";

interface Props {
  onCreated: () => void;
}

export const ReferralCreateCard: React.FC<Props> = ({ onCreated }) => {
  const [jobId, setJobId] = useState("");
  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [note, setNote] = useState("");

  const { data: jobs = [] } = useQuery({
    queryKey: ["jobs", "referral-picker"],
    queryFn: () => jobService.searchJobs({ size: 50 }),
    select: (res) => res.data?.content ?? [],
  });

  const create = useMutation({
    mutationFn: () =>
      referralService.create({
        jobId: Number(jobId),
        candidateName,
        candidateEmail,
        note: note.trim() || undefined,
      }),
    onSuccess: (item) => {
      const link = `${window.location.origin}/referrals?code=${item.referralCode}`;
      void navigator.clipboard?.writeText(link);
      toast.success("Referral created & link copied!", {
        description: `Code: ${item.referralCode}`,
      });
      setCandidateName("");
      setCandidateEmail("");
      setNote("");
      onCreated();
    },
    onError: (err) =>
      toast.error("Could not create referral", {
        description: getErrorMessage(err),
      }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobId || !candidateName.trim() || !candidateEmail.trim()) return;
    create.mutate();
  };

  return (
    <Card className="space-y-4 p-5 shadow-xs">
      <div>
        <h2 className="text-sm font-bold text-slate-900">Refer a Friend</h2>
        <p className="text-xs text-slate-500">
          Pick an open role and generate a unique referral code to share.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <select
          required
          value={jobId}
          onChange={(e) => setJobId(e.target.value)}
          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-800 focus:border-primary-500 focus:outline-none"
        >
          <option value="">Select a published job...</option>
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title} — {j.companyName}
            </option>
          ))}
        </select>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            required
            maxLength={100}
            value={candidateName}
            onChange={(e) => setCandidateName(e.target.value)}
            placeholder="Friend's full name"
            className="h-10 rounded-xl border border-slate-200 px-3 text-xs focus:border-primary-500 focus:outline-none"
          />
          <input
            required
            type="email"
            maxLength={150}
            value={candidateEmail}
            onChange={(e) => setCandidateEmail(e.target.value)}
            placeholder="Friend's email"
            className="h-10 rounded-xl border border-slate-200 px-3 text-xs focus:border-primary-500 focus:outline-none"
          />
        </div>

        <textarea
          rows={2}
          maxLength={500}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note: why are they a great fit?"
          className="w-full rounded-xl border border-slate-200 p-3 text-xs focus:border-primary-500 focus:outline-none"
        />

        <Button
          type="submit"
          size="sm"
          disabled={create.isPending}
          className="h-10 cursor-pointer rounded-xl px-4 text-xs font-semibold"
        >
          {create.isPending ? (
            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
          ) : (
            <Send className="mr-1.5 h-3.5 w-3.5" />
          )}
          Generate Referral Link
        </Button>
      </form>
    </Card>
  );
};
