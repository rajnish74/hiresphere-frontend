import React, { useEffect, useRef } from "react";

import { Bot, Loader2, Sparkles, User } from "lucide-react";
import type { CoachMessage } from "@/services/careerCoachService";
import { CoachMarkdown } from "./CoachMarkdown";

interface Props {
  messages: CoachMessage[];
  isSending: boolean;
  onQuickPrompt: (prompt: string) => void;
}

const STARTERS = [
  "Review my profile and tell me my top 3 skill gaps for backend roles.",
  "How should I present my projects to stand out in campus placements?",
  "Give me a 4-week interview prep plan based on my current tech stack.",
  "What system design topics should I learn next given my experience?",
];

export const CoachMessageList: React.FC<Props> = ({
  messages,
  isSending,
  onQuickPrompt,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isSending]);

  if (messages.length === 0 && !isSending) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <Sparkles className="h-6 w-6" />
        </div>

        <h2 className="text-sm font-bold text-slate-900">
          Ask your AI Career Coach anything
        </h2>

        <p className="mt-1 max-w-md text-xs text-slate-500">
          I already know your skills, projects, and experience from your
          HireSphere profile.
        </p>

        <div className="mt-5 grid w-full max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2">
          {STARTERS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onQuickPrompt(q)}
              className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left text-xs text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50/50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
      {messages.map((m) => {
        const isUser = m.role === "USER";

        return (
          <div
            key={m.id}
            className={`flex items-start gap-3 ${
              isUser ? "flex-row-reverse" : ""
            }`}
          >
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                isUser
                  ? "bg-primary-600 text-white"
                  : "bg-indigo-50 text-indigo-600"
              }`}
            >
              {isUser ? (
                <User className="h-4 w-4" />
              ) : (
                <Bot className="h-4 w-4" />
              )}
            </div>

            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                isUser
                  ? "whitespace-pre-wrap bg-primary-600 text-white"
                  : "border border-slate-200 bg-slate-50 text-slate-800"
              }`}
            >
              {isUser ? m.content : <CoachMarkdown content={m.content} />}
            </div>
          </div>
        );
      })}

      {isSending && (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Bot className="h-4 w-4" />
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-600" />
            Thinking based on your profile...
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
};
