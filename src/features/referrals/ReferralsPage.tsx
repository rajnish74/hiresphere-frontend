import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Gift, Loader2, TicketCheck } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { referralService } from "@/services/referralService";
import { getErrorMessage } from "@/lib/errors";
import { ReferralCreateCard } from "./components/ReferralCreateCard";
import { ReferralListCard } from "./components/ReferralListCard";

const REFERRALS_KEY = ["referrals", "mine"];

export const ReferralsPage: React.FC = () => {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [codeInput, setCodeInput] = useState(searchParams.get("code") ?? "");

  const { data, isLoading } = useQuery({
    queryKey: REFERRALS_KEY,
    queryFn: referralService.getMine,
  });

  const claim = useMutation({
    mutationFn: () => referralService.claim(codeInput),
    onSuccess: (res) => {
      toast.success(
        `Referral claimed for ${res.jobTitle} at ${res.companyName}!`,
      );
      setCodeInput("");
      navigate(`/jobs/${res.jobId}/apply`);
    },
    onError: (err) =>
      toast.error("Could not claim referral", {
        description: getErrorMessage(err),
      }),
  });

  const stats = [
    { label: "Total Sent", value: data?.total ?? 0 },
    { label: "Pending Invite", value: data?.invited ?? 0 },
    { label: "Claimed", value: data?.claimed ?? 0 },
    { label: "Hired", value: data?.hired ?? 0 },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900">
          <Gift className="h-6 w-6 text-primary-600" />
          Referrals
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Refer friends to open roles or claim a referral code you received.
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

      <Card className="flex flex-col gap-3 border-indigo-200/80 bg-indigo-50/40 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5 text-xs">
          <TicketCheck className="h-5 w-5 shrink-0 text-indigo-600" />
          <div>
            <p className="font-bold text-slate-900">Have a referral code?</p>
            <p className="text-slate-500">
              Claim it to jump straight to that job's application.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
            placeholder="REF-XXXXXXXX"
            className="h-9 w-36 rounded-xl border border-slate-200 bg-white px-3 font-mono text-xs uppercase focus:border-primary-500 focus:outline-none"
          />
          <Button
            type="button"
            size="sm"
            disabled={claim.isPending || !codeInput.trim()}
            onClick={() => claim.mutate()}
            className="h-9 cursor-pointer rounded-xl px-4 text-xs font-semibold"
          >
            {claim.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              "Claim"
            )}
          </Button>
        </div>
      </Card>

      <ReferralCreateCard
        onCreated={() => void qc.invalidateQueries({ queryKey: REFERRALS_KEY })}
      />

      {isLoading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="h-6 w-6 animate-spin text-primary-600" />
        </div>
      ) : (
        <ReferralListCard items={data?.items ?? []} />
      )}
    </div>
  );
};
