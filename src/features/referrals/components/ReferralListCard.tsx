import React from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import type { ReferralItem } from "@/services/referralService";

const STATUS_STYLE: Record<ReferralItem["status"], string> = {
  INVITED: "bg-amber-50 text-amber-700",
  CLAIMED: "bg-indigo-50 text-indigo-700",
  HIRED: "bg-emerald-50 text-emerald-700",
};

interface Props {
  items: ReferralItem[];
}

export const ReferralListCard: React.FC<Props> = ({ items }) => {
  const copyLink = async (code: string) => {
    const link = `${window.location.origin}/referrals?code=${code}`;
    await navigator.clipboard.writeText(link);
    toast.success("Referral link copied!");
  };

  return (
    <Card className="space-y-4 p-5 shadow-xs">
      <h2 className="text-sm font-bold text-slate-900">Your Sent Referrals</h2>

      {items.length === 0 ? (
        <p className="py-6 text-center text-xs text-slate-400">
          No referrals yet. Refer a friend above to generate your first code.
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-0.5">
                <p className="truncate text-xs font-bold text-slate-900">
                  {item.candidateName}{" "}
                  <span className="font-normal text-slate-400">
                    ({item.candidateEmail})
                  </span>
                </p>
                <p className="truncate text-[11px] text-slate-600">
                  {item.jobTitle} · {item.companyName}
                </p>
                <p className="font-mono text-[11px] text-indigo-600">
                  {item.referralCode}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_STYLE[item.status]}`}
                >
                  {item.status}
                </span>
                <button
                  type="button"
                  onClick={() => void copyLink(item.referralCode)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <Copy className="h-3 w-3" /> Copy Link
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
