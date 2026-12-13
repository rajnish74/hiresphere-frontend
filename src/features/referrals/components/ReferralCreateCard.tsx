import React, { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import { recruiterService } from "@/services/recruiterService";
import { referralService } from "@/services/referralService";
import { getErrorMessage } from "@/lib/errors";

interface Props {
  onCreated: () => void;
}

interface RecruiterJobOption {
  id: number;
  title: string;
  location?: string | null;
}

export const ReferralCreateCard: React.FC<Props> = ({ onCreated }) => {
  const [jobId, setJobId] = useState("");
  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [note, setNote] = useState("");

  const { data: jobs = [] } = useQuery({
    queryKey: ["recruiter", "jobs", "referral-picker"],
    queryFn: () => recruiterService.listJobs("PUBLISHED", 0, 50),
    select: (res): RecruiterJobOption[] =>
      res?.data?.content ?? res?.content ?? [],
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
      toast.success("Referral created & invite link copied!", {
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
    if (!jobId) {
      toast.error("Please select one of your published jobs");
      return;
    }
    if (!candidateName.trim() || !candidateEmail.trim()) return;
    create.mutate();
  };

  return (
    <Card className="space-y-4 p-5 shadow-xs">
      <div>
        <h2 className="text-sm font-bold text-slate-900">
          Create Official Referral
        </h2>
        <p className="text-xs text-slate-500">
          Generate a single-use referral invite link for one of your company's
          open roles.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <CustomDropdown
          value={jobId}
          onChange={setJobId}
          placeholder="Select your company's published job..."
          options={jobs.map((j) => ({
            value: String(j.id),
            label: j.title,
            sublabel: j.location || undefined,
          }))}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            required
            maxLength={100}
            value={candidateName}
            onChange={(e) => setCandidateName(e.target.value)}
            placeholder="Candidate full name"
            className="h-10 rounded-xl border border-slate-200 px-3 text-xs focus:border-primary-500 focus:outline-none"
          />
          <input
            required
            type="email"
            maxLength={150}
            value={candidateEmail}
            onChange={(e) => setCandidateEmail(e.target.value)}
            placeholder="Candidate email"
            className="h-10 rounded-xl border border-slate-200 px-3 text-xs focus:border-primary-500 focus:outline-none"
          />
        </div>

        <textarea
          rows={2}
          maxLength={500}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Recommendation note (e.g. Strong Java & microservices background)"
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
