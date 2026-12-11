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
  const [streaming, setStreaming] = useState(false);

  const { data: messages = [], isLoading } = useQuery({
    queryKey: COACH_KEY,
    queryFn: careerCoachService.getHistory,
  });

  const clear = useMutation({
    mutationFn: careerCoachService.clearHistory,
    onSuccess: () => {
      qc.setQueryData<CoachMessage[]>(COACH_KEY, []);
      toast.success("Conversation cleared");
    },
    onError: (err) => toast.error(getErrorMessage(err, "Failed to clear chat")),
  });

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;

    setInput("");
    setStreaming(true);

    const tempUserId = Date.now();
    const tempBotId = tempUserId + 1;
    const now = new Date().toISOString();

    // Show user message immediately + live streaming assistant bubble
    qc.setQueryData<CoachMessage[]>(COACH_KEY, (prev = []) => [
      ...prev,
      { id: tempUserId, role: "USER", content: trimmed, createdAt: now },
      { id: tempBotId, role: "ASSISTANT", content: "", createdAt: now },
    ]);

    try {
      await careerCoachService.streamMessage(trimmed, (chunk) => {
        qc.setQueryData<CoachMessage[]>(COACH_KEY, (prev = []) =>
          prev.map((m) =>
            m.id === tempBotId ? { ...m, content: m.content + chunk } : m,
          ),
        );
      });
      await qc.invalidateQueries({ queryKey: COACH_KEY });
    } catch (err) {
      qc.setQueryData<CoachMessage[]>(COACH_KEY, (prev = []) =>
        prev.filter((m) => m.id !== tempBotId),
      );
      toast.error("Coach could not reply", {
        description: getErrorMessage(err, "Try again in a moment."),
      });
    } finally {
      setStreaming(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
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
            disabled={clear.isPending || streaming}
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
            isSending={
              streaming && messages[messages.length - 1]?.content === ""
            }
            onQuickPrompt={(q) => void sendMessage(q)}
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
            disabled={streaming || !input.trim()}
            className="h-11 cursor-pointer rounded-xl px-4 text-xs font-semibold"
          >
            {streaming ? (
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
