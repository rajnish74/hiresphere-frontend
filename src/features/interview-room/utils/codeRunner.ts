import { apiClient } from "@/services/apiClient";

export interface CodeExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
}

function runJavaScriptInWorker(code: string): Promise<CodeExecutionResult> {
  return new Promise((resolve) => {
    const start = performance.now();
    const workerSource = `
      const logs = [];
      const fmt = (v) => {
        if (typeof v === 'object' && v !== null) {
          try { return JSON.stringify(v); } catch { return String(v); }
        }
        return String(v);
      };
      console.log = (...args) => logs.push(args.map(fmt).join(' '));
      console.error = (...args) => logs.push('[ERR] ' + args.map(fmt).join(' '));
      self.onmessage = (e) => {
        try {
          const fn = new Function(e.data);
          const ret = fn();
          if (ret !== undefined) logs.push(fmt(ret));
          self.postMessage({ stdout: logs.join('\\n'), stderr: '', exitCode: 0 });
        } catch (err) {
          self.postMessage({
            stdout: logs.join('\\n'),
            stderr: err && err.stack ? String(err.stack) : String(err),
            exitCode: 1
          });
        }
      };
    `;

    const blob = new Blob([workerSource], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    const timer = window.setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        stdout: "",
        stderr: "Execution timed out after 3000ms (possible infinite loop).",
        exitCode: 124,
        durationMs: Math.round(performance.now() - start),
      });
    }, 3000);

    worker.onmessage = (e) => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        stdout: e.data.stdout ?? "",
        stderr: e.data.stderr ?? "",
        exitCode: e.data.exitCode ?? 0,
        durationMs: Math.round(performance.now() - start),
      });
    };

    worker.onerror = (err) => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        stdout: "",
        stderr: err.message || "Runtime error",
        exitCode: 1,
        durationMs: Math.round(performance.now() - start),
      });
    };

    worker.postMessage(code);
  });
}

export async function executeInterviewCode(
  language: string,
  code: string,
): Promise<CodeExecutionResult> {
  const normalized = language.trim().toLowerCase();
  if (normalized === "javascript" || normalized === "js") {
    return runJavaScriptInWorker(code);
  }
  const res = await apiClient.post("/interview-rooms/execute-code", {
    language: normalized,
    code,
  });
  return (res.data?.data ?? res.data) as CodeExecutionResult;
}
