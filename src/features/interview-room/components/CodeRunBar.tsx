import React, { useState } from "react";
import { Loader2, Play, Terminal, Trash2 } from "lucide-react";
import {
  executeInterviewCode,
  type CodeExecutionResult,
} from "../utils/codeRunner";
import { getErrorMessage } from "@/lib/errors";

interface CodeRunBarProps {
  language: string;
  code: string;
}

export const CodeRunBar: React.FC<CodeRunBarProps> = ({ language, code }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<CodeExecutionResult | null>(null);

  const handleRun = async () => {
    if (!code.trim() || isRunning) return;
    setIsRunning(true);
    try {
      const res = await executeInterviewCode(language, code);
      setResult(res);
    } catch (err) {
      setResult({
        stdout: "",
        stderr: getErrorMessage(err, "Execution failed"),
        exitCode: 1,
        durationMs: 0,
      });
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="border-t border-slate-700 bg-slate-950 text-slate-100">
      <div className="flex items-center justify-between px-3 py-2">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-400">
          <Terminal className="h-3.5 w-3.5 text-emerald-400" />
          <span>Console Output</span>
          {result && (
            <span
              className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                result.exitCode === 0
                  ? "bg-emerald-950 text-emerald-400"
                  : "bg-red-950 text-red-400"
              }`}
            >
              {result.exitCode === 0 ? "OK" : `Exit ${result.exitCode}`} ·{" "}
              {result.durationMs}ms
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {result && (
            <button
              type="button"
              onClick={() => setResult(null)}
              className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              title="Clear output"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            disabled={isRunning || !code.trim()}
            onClick={() => void handleRun()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            {isRunning ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3 w-3 fill-white" />
            )}
            Run Code
          </button>
        </div>
      </div>

      {result && (
        <pre className="max-h-36 overflow-y-auto border-t border-slate-800 px-3 py-2 font-mono text-xs leading-relaxed whitespace-pre-wrap">
          {result.stdout && (
            <span className="text-emerald-300">{result.stdout}</span>
          )}
          {result.stderr && (
            <span className="block text-rose-400">{result.stderr}</span>
          )}
          {!result.stdout && !result.stderr && (
            <span className="text-slate-500">
              (Program finished with no output)
            </span>
          )}
        </pre>
      )}
    </div>
  );
};
