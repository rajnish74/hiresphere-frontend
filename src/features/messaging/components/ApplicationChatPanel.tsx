import React, { useEffect, useRef, useState } from "react";
import { Send, Lock, MessageSquare, Loader2, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  useApplicationMessages,
  useSendApplicationMessage,
} from "@/features/messaging/hooks/useApplicationMessages";

interface Props {
  applicationId: number;
  compact?: boolean;
}

function formatMessageTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export const ApplicationChatPanel: React.FC<Props> = ({
  applicationId,
  compact = false,
}) => {
  const { data: thread, isLoading } = useApplicationMessages(applicationId);
  const sendMutation = useSendApplicationMessage(applicationId);
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const messages = thread?.messages ?? [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed || sendMutation.isPending || !thread?.canSend) return;
    sendMutation.mutate(trimmed, {
      onSuccess: () => setDraft(""),
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8 text-xs text-slate-400 gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-primary-600" />
        Loading conversation...
      </div>
    );
  }

  if (!thread) return null;

  // Compact mode on Candidate drawer: hide completely if locked & no past messages
  if (compact && !thread.canSend && messages.length === 0) {
    return null;
  }

  return (
    <div
      className={
        compact
          ? "rounded-2xl border border-slate-200/80 bg-white overflow-hidden"
          : "flex flex-col h-[calc(100vh-210px)] min-h-[380px] rounded-2xl border border-slate-200/80 bg-white overflow-hidden"
      }
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-primary-600" />
          <h4 className="text-xs font-bold text-slate-900">Direct Messages</h4>
        </div>
        <span className="text-[10px] font-semibold text-emerald-600">
          {thread.canSend ? "● Live" : "Read-only"}
        </span>
      </div>

      {/* Messages List */}
      <div
        className={`overflow-y-auto px-4 py-3 space-y-3 ${
          compact ? "max-h-72" : "flex-1"
        }`}
      >
        {messages.length === 0 ? (
          <div className="py-8 text-center space-y-1">
            <p className="text-xs font-semibold text-slate-700">
              No messages yet
            </p>
            <p className="text-[11px] text-slate-400">
              {thread.canSend
                ? "Start the conversation about interview details or next steps."
                : thread.lockReason}
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.mine ? "items-end" : "items-start"
              }`}
            >
              {!msg.mine && (
                <span className="text-[10px] font-semibold text-slate-400 mb-1 px-1">
                  {msg.senderName}
                </span>
              )}
              <div
                className={`max-w-[82%] whitespace-pre-wrap break-words px-3.5 py-2 text-xs leading-relaxed ${
                  msg.mine
                    ? "rounded-2xl rounded-br-sm bg-primary-600 text-white"
                    : "rounded-2xl rounded-bl-sm bg-slate-100 text-slate-800"
                }`}
              >
                {msg.body}
              </div>
              <span className="mt-1 px-1 inline-flex items-center gap-1 text-[10px] text-slate-400">
                {formatMessageTime(msg.createdAt)}
                {msg.mine && msg.readAt && (
                  <CheckCheck className="w-3 h-3 text-primary-500" />
                )}
              </span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Composer or Lock Banner */}
      {thread.canSend ? (
        <div className="border-t border-slate-100 p-2.5 bg-slate-50/50 flex items-end gap-2">
          <textarea
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Write a message... (Enter to send)"
            className="flex-1 resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500 max-h-24"
          />
          <Button
            type="button"
            size="sm"
            onClick={handleSend}
            disabled={!draft.trim() || sendMutation.isPending}
            className="h-9 px-3 rounded-xl cursor-pointer shrink-0"
          >
            {sendMutation.isPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
          </Button>
        </div>
      ) : (
        <div className="border-t border-slate-100 bg-slate-50 px-3.5 py-2.5 flex items-center gap-2 text-[11px] text-slate-500">
          <Lock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
          <span>{thread.lockReason}</span>
        </div>
      )}
    </div>
  );
};
