import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Gift, Loader2, TicketCheck } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { referralService } from "@/services/referralService";
import { getErrorMessage } from "@/lib/errors";

export const ReferralsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [codeInput, setCodeInput] = useState(searchParams.get("code") ?? "");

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

  return (
    <div className="mx-auto max-w-2xl space-y-6 pb-12">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900">
          <Gift className="h-6 w-6 text-primary-600" />
          Claim a Referral
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Received an official referral code from a hiring team? Enter it below
          to fast-track your application.
        </p>
      </div>

      <Card className="space-y-4 border-indigo-200/80 bg-indigo-50/40 p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-2.5 text-xs">
          <TicketCheck className="h-5 w-5 shrink-0 text-indigo-600" />
          <div>
            <p className="font-bold text-slate-900">Enter your referral code</p>
            <p className="text-slate-500">
              Format: <span className="font-mono">REF-XXXXXXXX</span>
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
            placeholder="REF-XXXXXXXX"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-sm uppercase text-slate-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 sm:flex-1 sm:text-xs"
          />
          <Button
            type="button"
            disabled={claim.isPending || !codeInput.trim()}
            onClick={() => claim.mutate()}
            className="h-11 shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-5 text-xs font-semibold"
          >
            {claim.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Claim & Apply"
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
};
