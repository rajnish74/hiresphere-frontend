import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Send, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  careerCoachService,
  type CoachMessage,
} from "@/services/careerCoachService";
import { getErrorMessage } from "@/lib/errors";
import { CoachMessageList } from "./components/CoachMessageList";

const COACH_KEY = ["candidate", "career-coach"];

export const CareerCoachPage: React.FC = () => {
  const qc = useQueryClient();
  const [input, setInput] = useState("");

  const { data: messages = [], isLoading } = useQuery({
    queryKey: COACH_KEY,
    queryFn: careerCoachService.getHistory,
  });

  const send = useMutation({
    mutationFn: (text: string) => careerCoachService.sendMessage(text),
    onSuccess: (turn) => {
      qc.setQueryData<CoachMessage[]>(COACH_KEY, (prev = []) => [
        ...prev,
        turn.userMessage,
        turn.assistantMessage,
      ]);
      setInput("");
    },
    onError: (err) =>
      toast.error("Coach could not reply", {
        description: getErrorMessage(err, "Try again in a moment."),
      }),
  });

  const clear = useMutation({
    mutationFn: careerCoachService.clearHistory,
    onSuccess: () => {
      qc.setQueryData<CoachMessage[]>(COACH_KEY, []);
      toast.success("Conversation cleared");
    },
    onError: (err) => toast.error(getErrorMessage(err, "Failed to clear chat")),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || send.isPending) return;
    send.mutate(trimmed);
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-4xl flex-col space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-slate-900">
            <Sparkles className="h-5 w-5 text-indigo-600" />
            AI Career Coach
          </h1>
          <p className="text-xs text-slate-500">
            Personalized interview prep, skill-gap roadmap, and resume feedback
            powered by your profile.
          </p>
        </div>

        {messages.length > 0 && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={clear.isPending}
            onClick={() => clear.mutate()}
            className="h-9 cursor-pointer rounded-xl text-xs font-semibold text-slate-600"
          >
            <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Clear Chat
          </Button>
        )}
      </div>

      <Card className="flex min-h-0 flex-1 flex-col overflow-hidden shadow-xs">
        {isLoading ? (
          <div className="flex flex-1 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary-600" />
          </div>
        ) : (
          <CoachMessageList
            messages={messages}
            isSending={send.isPending}
            onQuickPrompt={(q) => send.mutate(q)}
          />
        )}

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-slate-200 bg-white p-3 sm:p-4"
        >
          <input
            type="text"
            maxLength={1500}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about skill gaps, interview prep, or your projects..."
            className="h-11 flex-1 rounded-xl border border-slate-200 px-3.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          />
          <Button
            type="submit"
            disabled={send.isPending || !input.trim()}
            className="h-11 cursor-pointer rounded-xl px-4 text-xs font-semibold"
          >
            {send.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </form>
      </Card>
    </div>
  );
};
