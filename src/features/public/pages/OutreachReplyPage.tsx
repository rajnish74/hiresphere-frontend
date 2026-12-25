import React, { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Building2, CheckCircle2, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { apiClient } from "@/services/apiClient";
import { getErrorMessage } from "@/lib/errors";

interface ReplyContextDto {
  candidateName: string;
  companyName: string;
  jobTitle: string;
  sequenceName: string;
  alreadyReplied: boolean;
  existingReply: string | null;
  repliedAt: string | null;
}

const QUICK_REPLIES: Record<string, { label: string; text: string }> = {
  INTERESTED: {
    label: "Yes, I'm Interested",
    text: "Yes, I'm interested! I'd love to schedule a quick intro call to discuss this role.",
  },
  DETAILS: {
    label: "Share CTC & Details",
    text: "Thanks for reaching out! Could you please share the compensation band, tech stack, and role scope?",
  },
  NOT_NOW: {
    label: "Not Looking Now",
    text: "Thanks for thinking of me! I'm not actively exploring new roles right now, but happy to stay connected.",
  },
};

export const OutreachReplyPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [searchParams] = useSearchParams();
  const quickKey = (searchParams.get("quick") || "").toUpperCase();
  const autoSubmitted = useRef(false);

  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState<ReplyContextDto | null>(null);

  const query = useQuery({
    queryKey: ["public", "outreach", "reply", token],
    enabled: Boolean(token),
    queryFn: async () => {
      const res = await apiClient.get<{ data: ReplyContextDto }>(
        `/public/outreach/reply/${token}`,
      );
      return res.data.data;
    },
  });

  const replyMutation = useMutation({
    mutationFn: async (replyText: string) => {
      const res = await apiClient.post<{ data: ReplyContextDto }>(
        `/public/outreach/reply/${token}`,
        { message: replyText.trim() },
      );
      return res.data.data;
    },
    onSuccess: (data) => {
      setSubmitted(data);
      toast.success(`Reply sent to ${data.companyName}!`);
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, "Could not send your reply.")),
  });

  // Auto-submit when candidate clicked a one-click pill directly in Gmail
  useEffect(() => {
    const preset = QUICK_REPLIES[quickKey];
    if (
      preset &&
      query.data &&
      !query.data.alreadyReplied &&
      !autoSubmitted.current
    ) {
      autoSubmitted.current = true;
      replyMutation.mutate(preset.text);
    }
  }, [quickKey, query.data, replyMutation]);

  const ctx = submitted ?? query.data;

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-indigo-600 px-6 py-5 text-white">
          <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-200">
            HireSphere Direct Reply
          </p>
          <h1 className="mt-1 text-lg font-extrabold">
            {ctx
              ? `${ctx.jobTitle} · ${ctx.companyName}`
              : "Respond to Recruiter"}
          </h1>
        </div>

        <div className="p-6">
          {query.isLoading ||
          (Boolean(QUICK_REPLIES[quickKey]) && replyMutation.isPending) ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-slate-500">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
              <p className="text-xs font-semibold">
                Sending your quick response...
              </p>
            </div>
          ) : query.isError || !ctx ? (
            <div className="space-y-3 py-6 text-center">
              <p className="text-sm font-bold text-slate-800">
                This reply link is invalid or expired.
              </p>
              <Link
                to="/jobs"
                className="inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                Browse Open Jobs
              </Link>
            </div>
          ) : ctx.alreadyReplied ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-emerald-800">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                <div className="text-xs">
                  <p className="font-bold">
                    Your reply was delivered to {ctx.companyName}!
                  </p>
                  <p className="text-emerald-700">
                    Follow-up emails for this role have been automatically
                    paused.
                  </p>
                </div>
              </div>

              {ctx.existingReply && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
                  <p className="mb-1 text-[10px] font-bold uppercase text-slate-400">
                    Your Message
                  </p>
                  <p className="whitespace-pre-wrap leading-relaxed">
                    {ctx.existingReply}
                  </p>
                </div>
              )}

              <Link
                to="/jobs"
                className="inline-flex rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Explore HireSphere Jobs →
              </Link>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!message.trim()) return;
                replyMutation.mutate(message);
              }}
              className="space-y-4"
            >
              <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                <Building2 className="h-4 w-4 shrink-0 text-indigo-600" />
                <span>
                  Hi{" "}
                  <strong className="text-slate-900">
                    {ctx.candidateName}
                  </strong>{" "}
                  — pick a quick reply or write a custom note to{" "}
                  <strong className="text-slate-900">{ctx.companyName}</strong>.
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {Object.entries(QUICK_REPLIES).map(([key, item]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMessage(item.text)}
                    className="cursor-pointer rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-800">
                  Your Reply / Query
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your custom message or click a quick reply above..."
                  maxLength={2000}
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={!message.trim() || replyMutation.isPending}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-xs font-extrabold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {replyMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>
                  {replyMutation.isPending
                    ? "Sending Reply..."
                    : "Send Reply to Hiring Team"}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default OutreachReplyPage;
