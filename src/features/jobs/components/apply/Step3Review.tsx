import React from "react";
import { FileText, Pencil } from "lucide-react";
import { formatDate } from "@/lib/format";
import { formatINR, type ApplyFormData } from "./types";

interface Props {
  form: ApplyFormData;
  companyName: string;
  onEdit: (step: number) => void;
}

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
    <dt className="text-slate-500">{label}</dt>
    <dd className="min-w-0 break-words font-semibold text-slate-900 sm:text-right">
      {children}
    </dd>
  </div>
);

const Section: React.FC<{
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}> = ({ title, onEdit, children }) => (
  <section className="rounded-2xl border border-slate-200/80 bg-slate-50/60 px-5 py-4">
    <div className="mb-1 flex items-center justify-between">
      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
        {title}
      </h3>
      <button
        type="button"
        onClick={onEdit}
        className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold text-primary-600 hover:underline"
      >
        <Pencil className="h-3 w-3" /> Edit
      </button>
    </div>
    <dl className="divide-y divide-slate-200/60 text-xs">{children}</dl>
  </section>
);

const NOT_SET = (
  <span className="font-medium text-slate-400">Not specified</span>
);

export const Step3Review: React.FC<Props> = ({ form, companyName, onEdit }) => {
  const salary = Number(form.expectedSalary);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-bold text-slate-900">Review & submit</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Check everything once. {companyName} will receive exactly this.
        </p>
      </div>

      <Section title="Your details" onEdit={() => onEdit(1)}>
        <Row label="Name">{form.fullName}</Row>
        <Row label="Email">{form.email}</Row>
        <Row label="Phone">{form.phone || NOT_SET}</Row>
        <Row label="Location">{form.currentLocation || NOT_SET}</Row>
        <Row label="Expected CTC">
          {form.expectedSalary && Number.isFinite(salary)
            ? `${formatINR(salary)} / year`
            : NOT_SET}
        </Row>
        <Row label="Available from">
          {form.availableFrom ? formatDate(form.availableFrom) : NOT_SET}
        </Row>
      </Section>

      <Section title="Resume & note" onEdit={() => onEdit(2)}>
        <Row label="Resume">
          <span className="inline-flex items-center gap-1.5 text-primary-700">
            <FileText className="h-3.5 w-3.5 shrink-0" />{" "}
            {form.resumeName.trim()}
          </span>
        </Row>
        <div className="space-y-2 py-3">
          <dt className="text-slate-500">Cover Letter / Message</dt>
          <dd className="min-w-0">
            {form.note.trim() ? (
              <p className="whitespace-pre-wrap rounded-xl border border-slate-200/80 bg-white p-4 text-left font-normal leading-relaxed text-slate-700">
                {form.note.trim()}
              </p>
            ) : (
              NOT_SET
            )}
          </dd>
        </div>
      </Section>

      <p className="text-[11px] leading-relaxed text-slate-400">
        By submitting, you share your profile and resume with {companyName}. You
        can track the status under My Applications and withdraw the application
        later.
      </p>
    </div>
  );
};
