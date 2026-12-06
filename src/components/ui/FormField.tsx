import React, { useId } from "react";
import { AlertCircle } from "lucide-react";

interface FieldA11y {
  id: string;
  invalid: boolean;
  "aria-describedby"?: string;
}

interface FormFieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  /** Small element shown on the right of the label row (e.g. "Forgot password?"). */
  labelAction?: React.ReactNode;
  /** Render prop: spread the given props on your input so the label,
   *  error and hint are all wired up for screen readers. */
  children: (field: FieldA11y) => React.ReactNode;
}

/**
 * Label + control + hint + inline error, in one place.
 * Fixes: inputs without labels, and browser-native "Please fill out this
 * field" bubbles (use <form noValidate> and pass `error` instead).
 */
export const FormField: React.FC<FormFieldProps> = ({
  label,
  hint,
  error,
  required,
  className = "",
  labelAction,
  children,
}) => {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-slate-700"
        >
          {label}
          {required && (
            <span className="ml-0.5 text-rose-500" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {labelAction}
      </div>

      {children({
        id,
        invalid: Boolean(error),
        "aria-describedby": describedBy,
      })}

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-rose-600"
        >
          <AlertCircle className="h-3 w-3 shrink-0" /> {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="mt-1.5 text-[11px] text-slate-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
};
