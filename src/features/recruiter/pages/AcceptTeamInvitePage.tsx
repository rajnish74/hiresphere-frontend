import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, Users } from "lucide-react";
import { toast } from "sonner";
import { teamService } from "@/services/teamService";
import { getErrorMessage } from "@/lib/errors";

export const AcceptTeamInvitePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") ?? "";
  const [isAccepting, setIsAccepting] = useState(false);

  const handleAccept = async () => {
    if (!token) return;
    setIsAccepting(true);
    try {
      const team = await teamService.acceptInvite(token);
      toast.success(`Joined ${team.companyName} as ${team.myRole}!`);
      navigate("/recruiter/company", { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not accept team invitation"));
    } finally {
      setIsAccepting(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center p-6">
      <div className="w-full max-w-md space-y-5 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
          <Users className="h-6 w-6" />
        </div>

        <div className="space-y-1">
          <h1 className="text-lg font-extrabold text-slate-900">
            Accept Hiring Team Invitation
          </h1>
          <p className="text-xs text-slate-500">
            Confirm below to join this organization&apos;s recruiter workspace
            on HireSphere.
          </p>
        </div>

        {token ? (
          <button
            type="button"
            disabled={isAccepting}
            onClick={() => void handleAccept()}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary-600 text-xs font-bold text-white hover:bg-primary-700 disabled:opacity-60"
          >
            {isAccepting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            Accept &amp; Join Workspace
          </button>
        ) : (
          <p className="text-xs font-semibold text-red-600">
            Missing invitation token.
          </p>
        )}

        <Link
          to="/recruiter/dashboard"
          className="inline-block text-xs font-semibold text-slate-500 hover:text-slate-800"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};
