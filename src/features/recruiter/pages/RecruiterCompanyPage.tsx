import React, { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import { recruiterService } from "@/services/recruiterService";
import { CompanyLogoUploader } from "@/features/recruiter/components/CompanyLogoUploader";
import { SmartAvatar } from "@/components/common/SmartAvatar";
import { mediaService } from "@/services/mediaService";
import {
  Building2,
  Globe,
  MapPin,
  Save,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import type { CompanyResponse, CompanyRequest } from "../types";
import { CompanyTeamCard } from "../components/CompanyTeamCard";

const INDUSTRIES_LIST = [
  "Software & Cloud Technology",
  "Fintech & Digital Banking",
  "E-Commerce & Retail Tech",
  "Artificial Intelligence & ML",
  "HealthTech & Life Sciences",
  "EdTech & Online Learning",
  "Logistics & Supply Chain",
  "Cybersecurity & Data Privacy",
  "Gaming & Interactive Media",
  "Other",
];

export const RecruiterCompanyPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [existingCompany, setExistingCompany] =
    useState<CompanyResponse | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [industry, setIndustry] = useState("Software & Cloud Technology");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");

  const fetchCompany = async () => {
    setIsLoading(true);

    try {
      const res = await recruiterService.getCompany();

      if (res?.data) {
        const comp: CompanyResponse = res.data;

        setExistingCompany(comp);
        setName(comp.name || "");
        setWebsite(comp.website || "");
        setIndustry(comp.industry || "Software & Cloud Technology");
        setLocation(comp.location || "");
        setDescription(comp.description || "");
      }
    } catch {
      // No company created yet
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCompany();
    const onRealtime = () => {
      void fetchCompany();
    };
    window.addEventListener("hiresphere:realtime-sync", onRealtime);
    return () => {
      window.removeEventListener("hiresphere:realtime-sync", onRealtime);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Company Name is required");
      return;
    }

    let cleanWebsite = website.trim();

    if (
      cleanWebsite &&
      !cleanWebsite.startsWith("http://") &&
      !cleanWebsite.startsWith("https://")
    ) {
      cleanWebsite = `https://${cleanWebsite}`;
    }

    const cleanIndustry = industry.trim();
    const payload: CompanyRequest = {
      name: name.trim(),
      website: cleanWebsite || undefined,
      industry:
        cleanIndustry && cleanIndustry !== "Other" ? cleanIndustry : undefined,
      description: description.trim() || undefined,
      location: location.trim() || undefined,
    };

    setIsSaving(true);

    try {
      if (existingCompany?.id) {
        await recruiterService.updateCompany(payload);

        toast.success("Company Profile Updated!", {
          description:
            "Your organization information has been saved successfully.",
        });
      } else {
        await recruiterService.createCompany(payload);

        toast.success("Organization Registered!", {
          description: "Your company profile is submitted for verification.",
        });
      }

      void fetchCompany();

      queryClient.invalidateQueries({
        queryKey: ["recruiter", "company"],
      });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Please check the form fields.";
      toast.error("Failed to save company profile", {
        description: msg,
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-20 text-center space-y-3">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin mx-auto" />

        <p className="text-xs text-slate-400 font-semibold">
          Loading company profile...
        </p>
      </div>
    );
  }

  const status =
    existingCompany?.status || existingCompany?.verificationStatus || "PENDING";

  const initials =
    name
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2) || "CO";

  const isPresetIndustry =
    INDUSTRIES_LIST.includes(industry) && industry !== "Other";

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      {/* 1. Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Company Profile &amp; Brand Settings
        </h1>

        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Manage your organization details, official domain, and employer
          branding visible to candidates.
        </p>
      </div>

      {/* 2. Verification Status Badge Banner */}
      {existingCompany && (
        <div
          className={`p-4 sm:p-5 rounded-2xl border flex items-center justify-between gap-4 ${
            status === "APPROVED"
              ? "bg-emerald-50/70 border-emerald-200 text-emerald-900"
              : status === "REJECTED"
                ? "bg-rose-50/70 border-rose-200 text-rose-900"
                : "bg-amber-50/70 border-amber-200 text-amber-900"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                status === "APPROVED"
                  ? "bg-emerald-100 text-emerald-700"
                  : status === "REJECTED"
                    ? "bg-rose-100 text-rose-700"
                    : "bg-amber-100 text-amber-700"
              }`}
            >
              {status === "APPROVED" ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : status === "REJECTED" ? (
                <ShieldAlert className="w-5 h-5" />
              ) : (
                <AlertTriangle className="w-5 h-5" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider">
                  Verification Status:
                </span>

                <span className="text-xs font-black px-2 py-0.5 rounded-full bg-white shadow-2xs">
                  {status}
                </span>
              </div>

              <p className="text-[11px] mt-0.5 opacity-90">
                {status === "APPROVED"
                  ? "Your employer profile is verified. You have full access to publish roles and hire talent."
                  : status === "REJECTED"
                    ? `Verification declined: ${
                        existingCompany.rejectionReason ||
                        "Please update your details."
                      }`
                    : "Your organization is currently under verification by our compliance team."}
              </p>
            </div>
          </div>

          {existingCompany.id && (
            <a
              href={`/companies/${existingCompany.id}`}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-bold text-slate-700 hover:text-primary-600 bg-white border border-slate-200 px-3.5 py-1.5 rounded-xl shrink-0 flex items-center gap-1.5 shadow-2xs"
            >
              <span>View Public Page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}

      {/* 3. Company Edit Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Company Logo Uploader */}
        {existingCompany?.id && (
          <CompanyLogoUploader
            companyId={existingCompany.id}
            companyName={existingCompany.name}
          />
        )}

        <Card className="p-6 bg-white border-slate-200/80 shadow-xs space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <SmartAvatar
              src={
                existingCompany?.id
                  ? mediaService.companyLogoUrlFor(existingCompany.id)
                  : null
              }
              initials={initials}
              alt={name || "Organization"}
              className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary-600 to-violet-600 text-white font-bold text-lg shadow-xs"
            />

            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Organization Information
              </h3>

              <p className="text-xs text-slate-500">
                This identity is showcased on all job postings and in company
                search.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Company Name */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Company Legal / Brand Name{" "}
                <span className="text-rose-500">*</span>
              </label>

              <div className="relative">
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Veridian Cloud Labs"
                  maxLength={150}
                  className="h-11 text-sm font-semibold pl-10 rounded-xl border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100"
                  required
                />

                <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Website & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Official Website URL
                </label>

                <div className="relative">
                  <Input
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://example.com"
                    maxLength={255}
                    className="h-11 text-sm font-medium pl-10 rounded-xl border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100"
                  />

                  <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Headquarters Location
                </label>

                <div className="relative">
                  <Input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Bengaluru, Karnataka, India"
                    maxLength={100}
                    className="h-11 text-sm font-medium pl-10 rounded-xl border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100"
                  />

                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Industry Selector (CustomDropdown + Optional Custom Input) */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold text-slate-700 block">
                Primary Industry Sector
              </label>

              <CustomDropdown
                value={isPresetIndustry ? industry : "Other"}
                onChange={(val) => setIndustry(val === "Other" ? "" : val)}
                options={INDUSTRIES_LIST.map((ind) => ({
                  value: ind,
                  label:
                    ind === "Other" ? "Other (Specify custom industry)" : ind,
                }))}
                buttonClassName="w-full h-11 rounded-xl"
              />

              {!isPresetIndustry && (
                <input
                  type="text"
                  value={industry === "Other" ? "" : industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  maxLength={100}
                  placeholder="Enter your custom industry (e.g. AgriTech, ClimateTech, SpaceTech)..."
                  className="w-full h-11 px-3.5 text-xs sm:text-sm font-medium rounded-xl border border-slate-200 bg-white text-slate-800 focus:border-primary-600 focus:ring-4 focus:ring-primary-100 outline-none"
                />
              )}
            </div>

            {/* Description */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-slate-700">
                  About the Company &amp; Culture
                </label>

                <span className="text-[11px] text-slate-400 font-mono">
                  {description.length} / 3000
                </span>
              </div>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                maxLength={3000}
                placeholder="Share your company mission, tech stack philosophy, team culture, and work environment..."
                className="w-full p-3.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100 transition-all resize-y leading-relaxed"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
            <Button
              type="submit"
              disabled={isSaving}
              className="h-11 px-6 text-xs font-bold rounded-xl cursor-pointer flex items-center gap-2 shadow-md shadow-primary-600/10"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}

              <span>
                {existingCompany?.id ? "Save Changes" : "Register Organization"}
              </span>
            </Button>
          </div>
        </Card>
      </form>
      <CompanyTeamCard />
    </div>
  );
};
