import React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Red border + aria-invalid. Usually set by <FormField>. */
  invalid?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", type = "text", invalid = false, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        aria-invalid={invalid || undefined}
        className={`flex h-9 w-full rounded-lg border bg-white px-3 py-1 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-transparent transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
          invalid
            ? "border-rose-300 focus:ring-rose-500"
            : "border-slate-200 focus:ring-primary-500"
        } ${className}`}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";
