import React from "react";
import { Card } from "@/components/ui/Card";
import { formatLpa, type SalaryBucket } from "@/services/salaryInsightsService";

interface BreakdownCardProps {
  title: string;
  items: SalaryBucket[];
}

const BreakdownCard: React.FC<BreakdownCardProps> = ({ title, items }) => {
  const maxVal = Math.max(...items.map((i) => i.medianAnnual), 1);

  return (
    <Card className="space-y-4 p-5 shadow-xs">
      <h3 className="text-sm font-bold text-slate-900">{title}</h3>
      {items.length === 0 ? (
        <p className="text-xs text-slate-400">
          Not enough data for this filter.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const pct = Math.max(
              8,
              Math.round((item.medianAnnual / maxVal) * 100),
            );
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="truncate font-semibold text-slate-700">
                    {item.label}{" "}
                    <span className="font-normal text-slate-400">
                      ({item.jobCount})
                    </span>
                  </span>
                  <span className="shrink-0 font-bold text-slate-900">
                    {formatLpa(item.medianAnnual)}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-primary-600 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};

interface Props {
  byLocation: SalaryBucket[];
  byWorkMode: SalaryBucket[];
  byExperience: SalaryBucket[];
  topPayingSkills: SalaryBucket[];
}

export const SalaryBreakdownCards: React.FC<Props> = ({
  byLocation,
  byWorkMode,
  byExperience,
  topPayingSkills,
}) => (
  <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
    <BreakdownCard title="Median Pay by Experience" items={byExperience} />
    <BreakdownCard title="Median Pay by Work Mode" items={byWorkMode} />
    <BreakdownCard title="Top Cities by Median Pay" items={byLocation} />
    <BreakdownCard title="Top-Paying Skills" items={topPayingSkills} />
  </div>
);
