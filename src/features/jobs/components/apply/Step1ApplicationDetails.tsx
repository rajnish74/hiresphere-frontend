import React from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { FormField } from "@/components/ui/FormField";
import {
  formatINR,
  todayISO,
  LOCATION_MAX,
  type ApplyErrors,
  type ApplyFormData,
} from "./types";

interface Props {
  form: ApplyFormData;
  errors: ApplyErrors;
  onChange: (patch: Partial<ApplyFormData>) => void;
}

export const Step1ApplicationDetails: React.FC<Props> = ({
  form,
  errors,
  onChange,
}) => {
  const salary = Number(form.expectedSalary);
  const salaryHint =
    form.expectedSalary && Number.isFinite(salary) && salary > 0
      ? `${formatINR(salary)} per year (${(salary / 100000).toFixed(salary % 100000 === 0 ? 0 : 1)} LPA)`
      : "Optional. Annual amount in rupees, e.g. 1200000";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-bold text-slate-900">Your details</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Confirm how the employer can reach you and what you expect.
        </p>
      </div>

      {/* Name and email come from the account; the application API does not accept edits to them */}
      <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        <div className="min-w-0 text-xs">
          <p className="truncate font-bold text-slate-900">{form.fullName}</p>
          <p className="truncate text-slate-500">{form.email}</p>
          <p className="mt-1.5 text-[11px] text-slate-400">
            From your account.{" "}
            <Link
              to="/profile"
              className="font-semibold text-primary-600 hover:underline"
            >
              Edit in profile
            </Link>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Phone number" required error={errors.phone}>
          {({ invalid, ...a11y }) => (
            <Input
              {...a11y}
              invalid={invalid}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+91 9876543210"
              value={form.phone}
              onChange={(e) => onChange({ phone: e.target.value })}
              className="h-11 rounded-xl px-3.5"
            />
          )}
        </FormField>

        <FormField label="Current location" error={errors.currentLocation}>
          {({ invalid, ...a11y }) => (
            <Input
              {...a11y}
              invalid={invalid}
              autoComplete="address-level2"
              maxLength={LOCATION_MAX}
              placeholder="e.g. Patna, Bengaluru"
              value={form.currentLocation}
              onChange={(e) => onChange({ currentLocation: e.target.value })}
              className="h-11 rounded-xl px-3.5"
            />
          )}
        </FormField>

        <FormField
          label="Expected CTC (per year)"
          hint={salaryHint}
          error={errors.expectedSalary}
        >
          {({ invalid, ...a11y }) => (
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                ₹
              </span>
              <Input
                {...a11y}
                invalid={invalid}
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="1200000"
                value={form.expectedSalary}
                onChange={(e) => onChange({ expectedSalary: e.target.value })}
                className="h-11 rounded-xl pl-8 pr-3.5"
              />
            </div>
          )}
        </FormField>

        <FormField
          label="Available from"
          hint="Optional. The earliest date you can join."
          error={errors.availableFrom}
        >
          {({ invalid, ...a11y }) => (
            <Input
              {...a11y}
              invalid={invalid}
              type="date"
              min={todayISO()}
              value={form.availableFrom}
              onChange={(e) => onChange({ availableFrom: e.target.value })}
              className="h-11 rounded-xl px-3.5"
            />
          )}
        </FormField>
      </div>
    </div>
  );
};
