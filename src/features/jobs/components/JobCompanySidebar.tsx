import React from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { SmartAvatar } from "@/components/common/SmartAvatar";
import { mediaService } from "@/services/mediaService";
import { MapPin, Building2, Globe, CheckCircle2 } from "lucide-react";
import type { CompanyInfo } from "../types";

interface JobCompanySidebarProps {
  company: CompanyInfo;
}

function normalizeWebsite(
  raw?: string,
): { href: string; label: string } | null {
  if (!raw || !raw.trim()) return null;
  let cleaned = raw.trim();
  // Clean accidental markdown link format like [nexgrid.data](https://nexgrid.data)
  const mdMatch = cleaned.match(/\((https?:\/\/[^)\s]+)\)/);
  if (mdMatch) {
    cleaned = mdMatch[1];
  } else {
    cleaned = cleaned.replace(/^\[/, "").split("](")[0].trim();
  }
  const href = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
  const label = cleaned.replace(/^https?:\/\//i, "").replace(/\/$/, "");
  return { href, label };
}

export const JobCompanySidebar: React.FC<JobCompanySidebarProps> = ({
  company,
}) => {
  const initials = company?.name
    ? company.name
        .split(" ")
        .filter(Boolean)
        .map((p) => p[0])
        .join("")
        .substring(0, 2)
        .toUpperCase()
    : "CO";

  const website = normalizeWebsite(company.website);

  return (
    <Card className="p-6 space-y-4 shadow-xs">
      <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
        About the company
      </h3>

      <div className="flex items-center gap-3.5">
        <SmartAvatar
          src={company.id ? mediaService.companyLogoUrlFor(company.id) : null}
          initials={initials}
          alt={company.name}
          className="w-12 h-12 rounded-xl bg-gradient-to-tr from-primary-600 to-violet-600 text-white font-extrabold text-sm shadow-xs"
        />
        <div className="min-w-0">
          <h4 className="text-xs font-bold text-slate-900 truncate">
            {company.id ? (
              <Link
                to={`/companies/${company.id}`}
                className="hover:text-primary-600 hover:underline"
              >
                {company.name}
              </Link>
            ) : (
              company.name
            )}
          </h4>
          <p className="text-[10px] text-emerald-600 flex items-center gap-0.5 font-semibold">
            <CheckCircle2 className="w-3 h-3" /> Verified Employer
          </p>
        </div>
      </div>

      <p className="text-xs text-slate-500 leading-relaxed font-normal">
        {company.description || "No company description added yet."}
      </p>

      <div className="space-y-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
        {company.location && (
          <div className="flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{company.location}</span>
          </div>
        )}
        {company.industry && (
          <div className="flex items-center gap-2.5">
            <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{company.industry}</span>
          </div>
        )}
        <div className="flex items-center gap-2.5 min-w-0">
          <Globe className="w-4 h-4 text-slate-400 shrink-0" />
          {website ? (
            <a
              href={website.href}
              target="_blank"
              rel="noreferrer"
              className="text-primary-600 hover:underline font-semibold truncate"
            >
              {website.label}
            </a>
          ) : (
            <span className="text-slate-400">Website not listed</span>
          )}
        </div>
      </div>
    </Card>
  );
};
