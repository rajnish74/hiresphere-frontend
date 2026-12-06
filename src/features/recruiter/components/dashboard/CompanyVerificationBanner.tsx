import React from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowRight, Building2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { CompanyResponse } from "../../types";

interface CompanyVerificationBannerProps {
  company: CompanyResponse | null;
}

export const CompanyVerificationBanner: React.FC<
  CompanyVerificationBannerProps
> = ({ company }) => {
  const navigate = useNavigate();

  if (!company) {
    return (
      <div className="p-4 sm:p-5 rounded-2xl bg-primary-50/70 border border-primary-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary-100 text-primary-700 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900">
              Complete Your Company Profile
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Register your organization name, domain, and headquarters to
              publish openings to candidates on HireSphere.
            </p>
          </div>
        </div>

        <Button
          size="sm"
          onClick={() => navigate("/recruiter/company")}
          className="h-9 px-4 text-xs font-bold rounded-xl shrink-0 cursor-pointer flex items-center gap-1.5"
        >
          <span>Setup Company</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </div>
    );
  }

  if (company.verificationStatus === "PENDING") {
    return (
      <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/80 border border-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900">
              Employer Verification Under Review
            </h4>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Our compliance team is verifying <strong>{company.name}</strong>.
              You can draft job roles now; publishing will unlock automatically
              upon verification.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate("/recruiter/company")}
          className="text-xs font-bold text-amber-800 hover:text-amber-900 bg-white border border-amber-300 px-3.5 py-1.5 rounded-xl shrink-0 cursor-pointer"
        >
          Review Company Info
        </button>
      </div>
    );
  }

  return null;
};
