import React, { useState } from "react";
import { CheckCircle2, Send, Trash2 } from "lucide-react";
import type { ProposedOutreachDraft } from "@/services/hiringAgentService";

interface Props {
  draft: ProposedOutreachDraft;
  isSending: boolean;
  isSent: boolean;
  onApproveSend: (applicationId: number, subject: string, body: string) => void;
  onDiscard: (applicationId: number) => void;
}

export const AgentDraftCard: React.FC<Props> = ({
  draft,
  isSending,
  isSent,
  onApproveSend,
  onDiscard,
}) => {
  const [subject, setSubject] = useState(draft.draftSubject);
  const [body, setBody] = useState(draft.draftBody);

  return (
    <div
      className={`space-y-3 rounded-2xl border p-4 transition-colors ${
        isSent
          ? "border-emerald-200 bg-emerald-50/40"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] font-bold text-indigo-700">
            #{draft.applicationId}
          </span>
          <span className="text-sm font-extrabold text-slate-900">
            {draft.candidateName}
          </span>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
            {draft.semanticMatchPercent}% match
          </span>
          <span className="rounded-full border border-violet-200 bg-violet-50 px-2 py-0.5 text-[10px] font-bold text-violet-700">
            {draft.verdict}
          </span>
        </div>
        <span className="text-[11px] font-semibold text-slate-500">
          {draft.jobTitle}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
        <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-2.5 text-emerald-950">
          <p className="text-[10px] font-extrabold uppercase text-emerald-700">
            Strengths
          </p>
          <p className="mt-0.5 leading-snug">{draft.strengths}</p>
        </div>
        <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-2.5 text-amber-950">
          <p className="text-[10px] font-extrabold uppercase text-amber-700">
            Verify / Gaps
          </p>
          <p className="mt-0.5 leading-snug">{draft.gaps}</p>
        </div>
      </div>

      {isSent ? (
        <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" /> Approved &amp; Sent via Email
        </div>
      ) : (
        <div className="space-y-2 pt-1">
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Email subject"
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-400 focus:bg-white"
          />
          <textarea
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-800 outline-none focus:border-indigo-400 focus:bg-white"
          />
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => onDiscard(draft.applicationId)}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" /> Discard
            </button>
            <button
              type="button"
              disabled={
                isSending ||
                subject.trim().length < 3 ||
                body.trim().length < 10
              }
              onClick={() => onApproveSend(draft.applicationId, subject, body)}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" /> Approve &amp; Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
