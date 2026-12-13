import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Copy, Gift, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  referralService,
  type CompanyReferralItem,
} from "@/services/referralService";
import { getErrorMessage } from "@/lib/errors";
import { ReferralCreateCard } from "@/features/referrals/components/ReferralCreateCard";

const KEY = ["recruiter", "referrals"];
const FILTERS = ["ALL", "INVITED", "CLAIMED", "HIRED"] as const;

const BADGE: Record<CompanyReferralItem["status"], string> = {
  INVITED: "bg-amber-50 text-amber-700",
  CLAIMED: "bg-indigo-50 text-indigo-700",
  HIRED: "bg-emerald-50 text-emerald-700",
};

export const RecruiterReferralsPage: React.FC = () => {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("ALL");

  const { data: items = [], isLoading } = useQuery({
    queryKey: KEY,
    queryFn: referralService.getCompanyReferrals,
  });

  const hire = useMutation({
    mutationFn: (id: number) => referralService.markHired(id),
    onSuccess: () => {
      toast.success("Referral marked as HIRED!");
      void qc.invalidateQueries({ queryKey: KEY });
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Failed to update referral")),
  });

  const copyLink = async (code: string) => {
    await navigator.clipboard.writeText(
      `${window.location.origin}/referrals?code=${code}`,
    );
    toast.success("Referral invite link copied!");
  };

  const visible =
    filter === "ALL" ? items : items.filter((i) => i.status === filter);
  const stats = [
    { label: "Total Referrals", value: items.length },
    {
      label: "Pending Invite",
      value: items.filter((i) => i.status === "INVITED").length,
    },
    {
      label: "Claimed",
      value: items.filter((i) => i.status === "CLAIMED").length,
    },
    { label: "Hired", value: items.filter((i) => i.status === "HIRED").length },
  ];

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
          <Gift className="h-5 w-5 text-primary-600" />
          Referrals
        </h1>
        <p className="text-xs text-slate-500">
          Invite referred candidates to your open roles and track their hiring
          status.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-4 shadow-xs">
            <p className="text-[11px] font-semibold text-slate-500">
              {s.label}
            </p>
            <p className="mt-1 text-xl font-extrabold text-slate-900">
              {s.value}
            </p>
          </Card>
        ))}
      </div>

      <ReferralCreateCard
        onCreated={() => void qc.invalidateQueries({ queryKey: KEY })}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-900">Company Referrals</h2>
        <div className="flex rounded-xl border border-slate-200 bg-white p-0.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold ${
                filter === f
                  ? "bg-primary-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="h-6 w-6 animate-spin text-primary-600" />
        </div>
      ) : visible.length === 0 ? (
        <Card className="p-10 text-center text-xs text-slate-400">
          No referrals in this filter yet.
        </Card>
      ) : (
        <div className="space-y-3">
          {visible.map((r) => (
            <Card
              key={r.id}
              className="flex flex-col gap-3 p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-900">
                    {r.candidateName}
                  </span>
                  <span className="text-slate-400">({r.candidateEmail})</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${BADGE[r.status]}`}
                  >
                    {r.status}
                  </span>
                </div>
                <p className="font-semibold text-primary-700">{r.jobTitle}</p>
                <p className="text-[11px] text-slate-500">
                  Referred by <strong>{r.referrerName}</strong> ·{" "}
                  <span className="font-mono text-indigo-600">
                    {r.referralCode}
                  </span>
                </p>
                {r.note && (
                  <p className="rounded-lg bg-slate-50 p-2.5 text-[11px] italic text-slate-600">
                    "{r.note}"
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => void copyLink(r.referralCode)}
                  className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy Link
                </button>
                {r.status !== "HIRED" && (
                  <Button
                    type="button"
                    size="sm"
                    disabled={hire.isPending}
                    onClick={() => hire.mutate(r.id)}
                    className="h-9 cursor-pointer rounded-xl px-3.5 text-xs font-semibold"
                  >
                    <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" /> Mark Hired
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
