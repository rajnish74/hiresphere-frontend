import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Send, Tag, X } from "lucide-react";
import { toast } from "sonner";
import { talentPoolService } from "@/services/talentPoolService";
import { recruiterService } from "@/services/recruiterService";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import { getErrorMessage } from "@/lib/errors";
import type { JobSummaryResponse } from "../../types";

const PRESET_TAGS = [
  "Silver Medalist",
  "Strong Backend",
  "Strong Frontend",
  "Future Fit",
  "Immediate Joiner",
];

interface RecruiterTalentPoolCardProps {
  candidateUserId: number;
}

export const RecruiterTalentPoolCard: React.FC<
  RecruiterTalentPoolCardProps
> = ({ candidateUserId }) => {
  const queryClient = useQueryClient();
  const [customTag, setCustomTag] = useState("");
  const [showInvite, setShowInvite] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [inviteMessage, setInviteMessage] = useState("");

  const queryKey = ["recruiter", "talent-pool", candidateUserId];

  const { data: pool } = useQuery({
    queryKey,
    queryFn: () => talentPoolService.get(candidateUserId),
  });

  const { data: publishedJobs = [] } = useQuery({
    queryKey: ["recruiter", "published-jobs-for-invite"],
    queryFn: async () => {
      const res = await recruiterService.listJobs("PUBLISHED", 0, 50);
      return (res?.data?.content ?? []) as JobSummaryResponse[];
    },
    enabled: showInvite,
  });

  const addTagMutation = useMutation({
    mutationFn: (tag: string) => talentPoolService.addTag(candidateUserId, tag),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKey, updated);
      setCustomTag("");
    },
    onError: (err) => toast.error(getErrorMessage(err, "Could not add tag")),
  });

  const removeTagMutation = useMutation({
    mutationFn: (tag: string) =>
      talentPoolService.removeTag(candidateUserId, tag),
    onSuccess: (updated) => queryClient.setQueryData(queryKey, updated),
  });

  const inviteMutation = useMutation({
    mutationFn: () =>
      talentPoolService.sendInvite(
        candidateUserId,
        Number(selectedJobId),
        inviteMessage.trim() || undefined,
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
      toast.success("Direct job invitation sent via In-App & Email!");
      setShowInvite(false);
      setSelectedJobId("");
      setInviteMessage("");
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not send invite")),
  });

  const tags = pool?.tags ?? [];
  const invites = pool?.invites ?? [];
  const jobOptions = publishedJobs.map((j) => ({
    value: String(j.id),
    label: j.title,
  }));

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Tag className="h-4 w-4 text-primary-600" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Talent Pool &amp; Re-Engagement
          </h4>
        </div>
        <button
          type="button"
          onClick={() => setShowInvite((v) => !v)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-primary-200 bg-primary-50 px-2.5 py-1 text-[11px] font-bold text-primary-700 hover:bg-primary-100"
        >
          <Send className="h-3 w-3" /> Invite to Role
        </button>
      </div>

      {/* Active Tags */}
      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTagMutation.mutate(tag)}
              className="cursor-pointer text-slate-400 hover:text-red-600"
              aria-label={`Remove ${tag}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        {tags.length === 0 && (
          <span className="text-[11px] text-slate-400">
            Tag strong candidates to easily re-engage them for future roles.
          </span>
        )}
      </div>

      {/* Quick Presets + Custom Tag Input */}
      <div className="flex flex-wrap gap-1">
        {PRESET_TAGS.filter(
          (p) => !tags.some((t) => t.toLowerCase() === p.toLowerCase()),
        ).map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => addTagMutation.mutate(preset)}
            className="cursor-pointer rounded-full border border-dashed border-slate-300 px-2 py-0.5 text-[10px] font-semibold text-slate-500 hover:border-primary-400 hover:text-primary-700"
          >
            + {preset}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (customTag.trim()) addTagMutation.mutate(customTag.trim());
        }}
        className="flex gap-2"
      >
        <input
          value={customTag}
          onChange={(e) => setCustomTag(e.target.value)}
          maxLength={50}
          placeholder="Add custom tag (e.g. System Design Star)..."
          className="h-8 flex-1 rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-primary-500"
        />
        <button
          type="submit"
          disabled={!customTag.trim() || addTagMutation.isPending}
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl bg-slate-900 px-3 text-xs font-bold text-white disabled:opacity-50"
        >
          <Plus className="h-3 w-3" /> Add
        </button>
      </form>

      {/* Re-Engagement Invite Form */}
      {showInvite && (
        <div className="space-y-2.5 rounded-xl border border-primary-100 bg-primary-50/40 p-3">
          <p className="text-[11px] font-bold text-slate-800">
            Invite candidate to apply for another published opening
          </p>
          <CustomDropdown
            value={selectedJobId}
            onChange={setSelectedJobId}
            options={jobOptions}
            placeholder={
              jobOptions.length > 0
                ? "Select a published job..."
                : "No published jobs found"
            }
          />
          <textarea
            rows={2}
            value={inviteMessage}
            onChange={(e) => setInviteMessage(e.target.value)}
            placeholder="Personal note (optional)..."
            className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-primary-500"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowInvite(false)}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!selectedJobId || inviteMutation.isPending}
              onClick={() => inviteMutation.mutate()}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-primary-600 px-3 py-1 text-xs font-bold text-white hover:bg-primary-700 disabled:opacity-50"
            >
              {inviteMutation.isPending && (
                <Loader2 className="h-3 w-3 animate-spin" />
              )}
              Send Invite
            </button>
          </div>
        </div>
      )}

      {/* Past Invites */}
      {invites.length > 0 && (
        <div className="space-y-1 border-t border-slate-100 pt-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Recent Invites Sent
          </p>
          {invites.slice(0, 3).map((inv) => (
            <p key={inv.id} className="text-[11px] text-slate-600">
              Invited to <strong>{inv.jobTitle}</strong> ·{" "}
              {new Date(inv.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
              })}
            </p>
          ))}
        </div>
      )}
    </div>
  );
};
