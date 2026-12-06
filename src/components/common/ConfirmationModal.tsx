import React from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AlertTriangle, X, Loader2 } from "lucide-react";

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  confirmText?: string;
  cancelLabel?: string;
  cancelText?: string;
  variant?: "danger" | "warning" | "primary";
  onConfirm: () => void;
  onCancel?: () => void;
  onClose?: () => void;
  isLoading?: boolean;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  title,
  description,
  confirmLabel,
  confirmText,
  cancelLabel,
  cancelText,
  variant = "danger",
  onConfirm,
  onCancel,
  onClose,
  isLoading = false,
}) => {
  if (!isOpen) return null;

  const resolvedConfirm = confirmText || confirmLabel || "Confirm Action";
  const resolvedCancel = cancelText || cancelLabel || "Cancel";

  const handleClose = () => {
    if (onCancel) onCancel();
    else if (onClose) onClose();
  };

  const getVariantStyles = () => {
    switch (variant) {
      case "danger":
        return {
          iconBg: "bg-rose-50 text-rose-600 border-rose-100",
          button: "bg-rose-600 hover:bg-rose-700 text-white",
        };
      case "warning":
        return {
          iconBg: "bg-amber-50 text-amber-600 border-amber-100",
          button: "bg-amber-600 hover:bg-amber-700 text-white",
        };
      default:
        return {
          iconBg: "bg-primary-50 text-primary-600 border-primary-100",
          button: "bg-primary-600 hover:bg-primary-700 text-white",
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <Card className="w-full max-w-md p-6 space-y-5 bg-white shadow-2xl rounded-2xl border-slate-100 relative">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${styles.iconBg}`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1 pr-6">
            <h3 className="text-base font-bold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500 leading-relaxed font-normal">
              {description}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClose}
            disabled={isLoading}
            className="text-xs font-semibold rounded-xl cursor-pointer"
          >
            {resolvedCancel}
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={onConfirm}
            disabled={isLoading}
            className={`text-xs font-bold rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5 ${styles.button}`}
          >
            {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{resolvedConfirm}</span>
          </Button>
        </div>
      </Card>
    </div>
  );
};
