import React, { useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface Props {
  open: boolean;
  onClose: () => void;
  /** Label for the confirm button, e.g. "Show 6 jobs". */
  resultsLabel: string;
  children: React.ReactNode;
}

/**
 * Bottom sheet for the filters on phones. Without it the whole filter panel
 * was stacked above the results, so users had to scroll past it to see a job.
 */
export const MobileFilterDrawer: React.FC<Props> = ({
  open,
  onClose,
  resultsLabel,
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // page behind must not scroll
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Filters"
    >
      <button
        type="button"
        aria-label="Close filters"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-slate-900/40 backdrop-blur-[2px]"
      />

      <div className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-3xl bg-slate-50 shadow-2xl animate-in slide-in-from-bottom duration-200">
        <div className="flex items-center justify-between px-5 pb-2 pt-4">
          <div
            className="mx-auto h-1 w-10 rounded-full bg-slate-300 sm:hidden"
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 top-3 cursor-pointer rounded-full p-2 text-slate-500 hover:bg-slate-200/60"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-4 pt-2">{children}</div>

        <div className="border-t border-slate-200 bg-white p-4">
          <Button
            onClick={onClose}
            className="h-11 w-full cursor-pointer rounded-xl text-sm font-bold"
          >
            {resultsLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};
