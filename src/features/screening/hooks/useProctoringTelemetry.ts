import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { proctoringService } from "@/services/proctoringService";

export function useProctoringTelemetry(
  assignmentId: number | undefined,
  active: boolean,
  onTabSwitch: () => void,
) {
  const lastBlurAt = useRef(0);

  useEffect(() => {
    if (!active || !assignmentId) return;

    const send = (eventType: string, detail: string) => {
      void proctoringService
        .recordEvent(assignmentId, { eventType, detail })
        .catch(() => {
          // Telemetry must never block the candidate test flow
        });
    };

    const onVisibility = () => {
      if (document.hidden) {
        onTabSwitch();
        send("TAB_SWITCH", "Candidate switched away from the assessment tab");
        toast.warning("Tab switch detected and logged for proctoring.");
      }
    };

    const onBlur = () => {
      const now = Date.now();
      if (now - lastBlurAt.current < 3000) return;
      lastBlurAt.current = now;
      send("WINDOW_BLUR", "Assessment window lost focus");
    };

    const onCopy = () => {
      send("COPY_ATTEMPT", "Candidate attempted to copy assessment content");
      toast.warning("Copy action logged for proctoring.");
    };

    const onPaste = (e: ClipboardEvent) => {
      const text = e.clipboardData?.getData("text") ?? "";
      send(
        "PASTE_BURST",
        `Clipboard paste detected (${text.length} characters)`,
      );
      toast.warning("Paste action logged for proctoring.");
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const isDevTools =
        e.key === "F12" ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "i");
      if (isDevTools) {
        send("DEVTOOLS_OPEN", `Blocked shortcut: ${e.key}`);
        toast.warning("DevTools shortcut logged for proctoring.");
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    document.addEventListener("copy", onCopy);
    document.addEventListener("paste", onPaste);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("paste", onPaste);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [active, assignmentId, onTabSwitch]);
}
