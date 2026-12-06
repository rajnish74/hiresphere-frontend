import React from "react";
import { Button } from "@/components/ui/Button";
import { Save } from "lucide-react";

interface PersonalInfoTabProps {
  profile: {
    fullName: string;
    email: string;
    phone: string;
    title: string;
    location: string;
    linkedin: string;
    github: string;
    portfolio: string;
    aboutMe: string;
  };
  onChange: (fields: any) => void;
  onSave: () => void;
}

export const PersonalInfoTab: React.FC<PersonalInfoTabProps> = ({
  profile,
  onChange,
  onSave,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-bold text-slate-900">
          Personal Information
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Keep your contact information and career summary up to date for
          recruiters.
        </p>
      </div>

      {/* Grid: 44px Roomy Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-1.5">
            Full name
          </label>
          <input
            type="text"
            value={profile.fullName}
            onChange={(e) => onChange({ fullName: e.target.value })}
            className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-1.5">
            Email address
          </label>
          <input
            type="email"
            value={profile.email}
            onChange={(e) => onChange({ email: e.target.value })}
            className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-1.5">
            Phone number
          </label>
          <input
            type="text"
            value={profile.phone}
            onChange={(e) => onChange({ phone: e.target.value })}
            className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-1.5">
            Headline / Job title
          </label>
          <input
            type="text"
            value={profile.title}
            onChange={(e) => onChange({ title: e.target.value })}
            className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-1.5">
            Current location
          </label>
          <input
            type="text"
            value={profile.location}
            onChange={(e) => onChange({ location: e.target.value })}
            className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-1.5">
            LinkedIn URL
          </label>
          <input
            type="text"
            value={profile.linkedin}
            onChange={(e) => onChange({ linkedin: e.target.value })}
            className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-1.5">
            GitHub URL
          </label>
          <input
            type="text"
            value={profile.github}
            onChange={(e) => onChange({ github: e.target.value })}
            className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-1.5">
            Portfolio URL
          </label>
          <input
            type="text"
            value={profile.portfolio}
            onChange={(e) => onChange({ portfolio: e.target.value })}
            className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      {/* About Me Bio */}
      <div>
        <div className="flex justify-between items-center mb-1.5">
          <label className="text-xs font-semibold text-slate-700">
            About me (Bio)
          </label>
          <span className="text-[11px] text-slate-400 font-medium">
            {profile.aboutMe.length}/500
          </span>
        </div>
        <textarea
          rows={4}
          value={profile.aboutMe}
          onChange={(e) => onChange({ aboutMe: e.target.value })}
          className="w-full text-xs p-3.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 leading-relaxed"
          placeholder="Briefly describe your core tech stack, experience and career aspirations..."
        />
      </div>

      {/* Save Button */}
      <div className="pt-2 flex justify-end">
        <Button
          onClick={onSave}
          size="md"
          className="h-11 px-6 text-xs font-semibold rounded-xl shadow-xs"
        >
          <Save className="w-3.5 h-3.5 mr-1.5" /> Save Changes
        </Button>
      </div>
    </div>
  );
};
