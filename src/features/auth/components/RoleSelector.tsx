import React from "react";
import { Building2, User } from "lucide-react";
import type { AuthRole } from "../types";

const OPTIONS: {
  value: AuthRole;
  title: string;
  hint: string;
  icon: typeof User;
}[] = [
  {
    value: "CANDIDATE",
    title: "Job Seeker",
    hint: "I want to find a job",
    icon: User,
  },
  {
    value: "RECRUITER",
    title: "Employer",
    hint: "I am hiring talent",
    icon: Building2,
  },
];

interface RoleSelectorProps {
  role: AuthRole;
  onChange: (role: AuthRole) => void;
  disabled?: boolean;
}

/** Two big choice cards, exposed to assistive tech as a radio group. */
export const RoleSelector: React.FC<RoleSelectorProps> = ({
  role,
  onChange,
  disabled,
}) => (
  <div
    role="radiogroup"
    aria-label="I am signing up as"
    className="grid grid-cols-2 gap-3"
  >
    {OPTIONS.map(({ value, title, hint, icon: Icon }) => {
      const selected = role === value;
      return (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={selected}
          disabled={disabled}
          onClick={() => onChange(value)}
          className={`cursor-pointer rounded-xl border p-3.5 text-left transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
            selected
              ? "border-primary-600 bg-primary-50/50 ring-2 ring-primary-500/20"
              : "border-slate-200 hover:bg-slate-50"
          }`}
        >
          <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-primary-100 text-primary-700">
            <Icon className="h-4 w-4" />
          </div>
          <p className="text-xs font-bold text-slate-900">{title}</p>
          <p className="text-[11px] text-slate-500">{hint}</p>
        </button>
      );
    })}
  </div>
);
