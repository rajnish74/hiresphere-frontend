import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, MailPlus, Shield, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { teamService, type CompanyMemberRole } from "@/services/teamService";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import { getErrorMessage } from "@/lib/errors";

const ROLE_OPTIONS = [
  { value: "HIRING_MANAGER", label: "Hiring Manager" },
  { value: "INTERVIEWER", label: "Technical Interviewer" },
];

const ROLE_BADGE: Record<CompanyMemberRole, { label: string; cls: string }> = {
  OWNER: { label: "Owner", cls: "bg-slate-900 text-white" },
  HIRING_MANAGER: {
    label: "Hiring Manager",
    cls: "bg-primary-50 text-primary-700 border border-primary-200",
  },
  INTERVIEWER: {
    label: "Interviewer",
    cls: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  },
};

export const CompanyTeamCard: React.FC = () => {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<string>("INTERVIEWER");

  const queryKey = ["recruiter", "team"];

  const { data: team, isLoading } = useQuery({
    queryKey,
    queryFn: teamService.getTeam,
    retry: false,
  });

  const inviteMutation = useMutation({
    mutationFn: () =>
      teamService.invite(
        email.trim(),
        role as "HIRING_MANAGER" | "INTERVIEWER",
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
      toast.success("Team invite sent via email!");
      setEmail("");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not send invite")),
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({
      memberId,
      nextRole,
    }: {
      memberId: number;
      nextRole: "HIRING_MANAGER" | "INTERVIEWER";
    }) => teamService.updateRole(memberId, nextRole),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
      toast.success("Member role updated");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not update role")),
  });

  const removeMutation = useMutation({
    mutationFn: (memberId: number) => teamService.remove(memberId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
      toast.info("Team member removed");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not remove member")),
  });

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-6 text-xs text-slate-400">
        <Loader2 className="h-4 w-4 animate-spin text-primary-600" /> Loading
        hiring team...
      </div>
    );
  }

  if (!team) return null;

  const isOwner = team.myRole === "OWNER";

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
            <Users className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Hiring Team &amp; Workspace Roles
            </h3>
            <p className="text-xs text-slate-500">
              Collaborate with Hiring Managers and Technical Interviewers under{" "}
              {team.companyName}.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">
          <Shield className="h-3 w-3 text-primary-600" />
          Your Role: {ROLE_BADGE[team.myRole].label}
        </span>
      </div>

      {/* Invite Form (Owner only) */}
      {isOwner && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (email.trim()) inviteMutation.mutate();
          }}
          className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:grid-cols-12"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="teammate@company.com"
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-primary-500 sm:col-span-5"
          />
          <div className="sm:col-span-4">
            <CustomDropdown
              value={role}
              onChange={setRole}
              options={ROLE_OPTIONS}
              placeholder="Select role"
            />
          </div>
          <button
            type="submit"
            disabled={inviteMutation.isPending || !email.trim()}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary-600 px-4 text-xs font-bold text-white hover:bg-primary-700 disabled:opacity-60 sm:col-span-3"
          >
            {inviteMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <MailPlus className="h-3.5 w-3.5" />
            )}
            Send Invite
          </button>
        </form>
      )}

      {/* Members List */}
      <div className="divide-y divide-slate-100">
        {team.members.map((m) => {
          const badge = ROLE_BADGE[m.role];
          const isRowOwner = m.role === "OWNER";
          return (
            <div
              key={`${m.id}-${m.email}`}
              className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">{m.fullName}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${badge.cls}`}
                  >
                    {badge.label}
                  </span>
                  {m.status === "PENDING" && (
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                      Invite Pending
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400">{m.email}</p>
              </div>

              {isOwner && !isRowOwner && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={updateRoleMutation.isPending}
                    onClick={() =>
                      updateRoleMutation.mutate({
                        memberId: m.id,
                        nextRole:
                          m.role === "HIRING_MANAGER"
                            ? "INTERVIEWER"
                            : "HIRING_MANAGER",
                      })
                    }
                    className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Switch to{" "}
                    {m.role === "HIRING_MANAGER"
                      ? "Interviewer"
                      : "Hiring Manager"}
                  </button>
                  <button
                    type="button"
                    disabled={removeMutation.isPending}
                    onClick={() => removeMutation.mutate(m.id)}
                    className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    title="Remove member"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
