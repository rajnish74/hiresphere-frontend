import React from "react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  Briefcase,
  MapPin,
  Users,
  Building,
  Laptop,
  Globe,
} from "lucide-react";
import type { JobType, WorkMode } from "../../types";

interface PostJobBasicInfoSectionProps {
  title: string;
  setTitle: (v: string) => void;
  jobType: JobType;
  setJobType: (v: JobType) => void;
  workMode: WorkMode;
  setWorkMode: (v: WorkMode) => void;
  location: string;
  setLocation: (v: string) => void;
  openings: number;
  setOpenings: (v: number) => void;
}

export const PostJobBasicInfoSection: React.FC<
  PostJobBasicInfoSectionProps
> = ({
  title,
  setTitle,
  jobType,
  setJobType,
  workMode,
  setWorkMode,
  location,
  setLocation,
  openings,
  setOpenings,
}) => {
  const jobTypeOptions: { value: JobType; label: string; desc: string }[] = [
    {
      value: "FULL_TIME",
      label: "Full-Time",
      desc: "Permanent salaried employment",
    },
    {
      value: "CONTRACT",
      label: "Contract",
      desc: "Fixed duration or milestone based",
    },
    {
      value: "INTERNSHIP",
      label: "Internship",
      desc: "Graduate trainee or student internship",
    },
    {
      value: "PART_TIME",
      label: "Part-Time",
      desc: "Flexible hours or partial engagement",
    },
  ];

  const workModeOptions: {
    value: WorkMode;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      value: "REMOTE",
      label: "Remote",
      icon: <Globe className="w-3.5 h-3.5" />,
    },
    {
      value: "HYBRID",
      label: "Hybrid",
      icon: <Laptop className="w-3.5 h-3.5" />,
    },
    {
      value: "ONSITE",
      label: "Onsite",
      icon: <Building className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <Card className="p-6 bg-white border-slate-200/80 shadow-xs space-y-6">
      <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
        <div className="w-8 h-8 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center font-bold">
          <Briefcase className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            1. Role Fundamentals
          </h3>
          <p className="text-xs text-slate-500">
            Define the position title, engagement model, and workplace location.
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {/* Job Title */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1.5">
            Job Title <span className="text-rose-500">*</span>
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Senior Backend Engineer (Java / Spring Boot)"
            maxLength={150}
            className="h-11 text-sm font-medium rounded-xl border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100"
            required
          />
          <div className="flex justify-between items-center mt-1">
            <span className="text-[11px] text-slate-400">
              Clear, industry-standard titles attract 3x more qualified
              applicants.
            </span>
            <span className="text-[11px] text-slate-400 font-mono">
              {title.length}/150
            </span>
          </div>
        </div>

        {/* Job Type Selector */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-2">
            Employment Type <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {jobTypeOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setJobType(opt.value)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  jobType === opt.value
                    ? "border-primary-600 bg-primary-50/60 ring-2 ring-primary-600/20 shadow-xs"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60"
                }`}
              >
                <div className="text-xs font-bold text-slate-900">
                  {opt.label}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5 leading-tight line-clamp-1">
                  {opt.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Work Mode & Openings Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Work Mode */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-2">
              Work Mode <span className="text-rose-500">*</span>
            </label>
            <div className="flex items-center gap-2">
              {workModeOptions.map((mode) => (
                <button
                  key={mode.value}
                  type="button"
                  onClick={() => setWorkMode(mode.value)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    workMode === mode.value
                      ? "border-primary-600 bg-primary-600 text-white shadow-xs"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {mode.icon}
                  <span>{mode.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Openings Count */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Available Openings <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Input
                type="number"
                min={1}
                max={1000}
                value={openings}
                onChange={(e) =>
                  setOpenings(Math.max(1, parseInt(e.target.value) || 1))
                }
                className="h-11 text-sm font-semibold pl-10 rounded-xl border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100"
                required
              />
              <Users className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Location Input */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1.5">
            Office / Hub Location
          </label>
          <div className="relative">
            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={
                workMode === "REMOTE"
                  ? "e.g. Remote (Pan-India / Anywhere)"
                  : "e.g. Bengaluru, Karnataka, India"
              }
              maxLength={100}
              className="h-11 text-sm font-medium pl-10 rounded-xl border-slate-200 focus:border-primary-600 focus:ring-4 focus:ring-primary-100"
            />
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Specify city or metropolitan area where candidates are expected to
            report or work.
          </p>
        </div>
      </div>
    </Card>
  );
};
