import React, { useEffect, useState } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ReasonActionModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  placeholder?: string;
  variant?: "danger" | "primary";
  checkboxLabel?: string;
  defaultChecked?: boolean;
  isSubmitting?: boolean;
  onConfirm: (reason: string, checked: boolean) => void;
  onCancel: () => void;
}

export const ReasonActionModal: React.FC<ReasonActionModalProps> = ({
  isOpen,
  title,
  description,
  confirmLabel,
  placeholder = "Enter a clear reason (recorded in the audit log)...",
  variant = "danger",
  checkboxLabel,
  defaultChecked = false,
  isSubmitting = false,
  onConfirm,
  onCancel,
}) => {
  const [reason, setReason] = useState("");
  const [checked, setChecked] = useState(defaultChecked);

  useEffect(() => {
    if (isOpen) {
      setReason("");
      setChecked(defaultChecked);
    }
  }, [isOpen, defaultChecked]);

  if (!isOpen) return null;

  const canSubmit = reason.trim().length >= 3 && !isSubmitting;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={() => !isSubmitting && onCancel()}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs animate-in fade-in"
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-in zoom-in-95 duration-150">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                variant === "danger"
                  ? "bg-rose-50 text-rose-600"
                  : "bg-primary-50 text-primary-600"
              }`}
            >
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">{title}</h3>
              <p className="mt-0.5 text-xs text-slate-500">{description}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (canSubmit) onConfirm(reason.trim(), checked);
          }}
          className="space-y-4 p-5"
        >
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Reason / Audit Note <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder={placeholder}
              className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              required
            />
          </div>

          {checkboxLabel && (
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => setChecked(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              <span>{checkboxLabel}</span>
            </label>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isSubmitting}
              onClick={onCancel}
              className="h-9 cursor-pointer rounded-xl px-4 text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={!canSubmit}
              className={`h-9 cursor-pointer rounded-xl px-4 text-xs font-bold disabled:opacity-50 ${
                variant === "danger"
                  ? "bg-rose-600 hover:bg-rose-700 text-white"
                  : ""
              }`}
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {confirmLabel}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
