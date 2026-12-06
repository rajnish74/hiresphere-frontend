import React, { useRef } from "react";
import { Card } from "@/components/ui/Card";
import { Camera, MapPin, Globe, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { mediaService } from "@/services/mediaService";
import { getErrorMessage } from "@/lib/errors";

const LinkedinIcon = ({
  className = "w-3.5 h-3.5",
}: {
  className?: string;
}) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9h2.79v8.37H6.46v-8.37M7.86 6.3a1.63 1.63 0 1 0 0 3.26 1.63 1.63 0 0 0 0-3.26Z" />
  </svg>
);

const GithubIcon = ({ className = "w-3.5 h-3.5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
    />
  </svg>
);

interface ProfileSidebarProps {
  fullName: string;
  title: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
}

export const ProfileSidebarCard: React.FC<ProfileSidebarProps> = ({
  fullName,
  title,
  location,
  linkedin,
  github,
  portfolio,
}) => {
  const { avatarUrl, updateAvatar } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initials =
    fullName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2) || "HS";

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error("File Too Large", {
        description: "Please select an image under 2MB.",
      });
      return;
    }

    try {
      const url = await mediaService.uploadAvatar(file);
      updateAvatar(url);
      toast.success("Profile photo saved!");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not upload profile photo."));
    } finally {
      e.target.value = "";
    }
  };

  return (
    <Card className="p-6 text-center space-y-5 shadow-xs bg-white border-slate-200">
      {/* Hidden file picker input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handlePhotoSelect}
      />

      {/* Avatar Circle with Camera Upload Button */}
      <div className="relative w-28 h-28 mx-auto group">
        <div
          onClick={() => fileInputRef.current?.click()}
          title="Click to change profile photo"
          className="w-28 h-28 rounded-full bg-gradient-to-tr from-primary-600 via-primary-700 to-violet-600 text-white font-black text-2xl flex items-center justify-center border-4 border-white shadow-md overflow-hidden cursor-pointer group-hover:scale-102 transition-all"
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={fullName}
              className="w-full h-full object-cover"
            />
          ) : (
            <span>{initials}</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Upload new profile photo"
          className="absolute bottom-0 right-1 p-2 rounded-full bg-primary-600 hover:bg-primary-700 text-white shadow-md transition-all cursor-pointer hover:scale-110"
        >
          <Camera className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Name, Headline & Verified Badge */}
      <div className="space-y-1">
        <h3 className="text-base font-bold text-slate-900">{fullName}</h3>
        <p className="text-xs text-primary-600 font-semibold">{title}</p>
        <p className="text-xs text-slate-400 flex items-center justify-center gap-1 pt-0.5">
          <MapPin className="w-3.5 h-3.5 text-slate-400" /> {location}
        </p>

        <div className="pt-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Active Job
            Seeker
          </span>
        </div>
      </div>

      {/* Social Links Box */}
      <div className="pt-4 border-t border-slate-100 space-y-2.5 text-xs text-left">
        {linkedin && (
          <a
            href={linkedin}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-slate-600 hover:text-primary-600 transition-colors"
          >
            <LinkedinIcon className="w-4 h-4 text-primary-600" />
            <span className="truncate">LinkedIn Profile</span>
          </a>
        )}

        {github && (
          <a
            href={github}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-slate-600 hover:text-primary-600 transition-colors"
          >
            <GithubIcon className="w-4 h-4 text-slate-800" />
            <span className="truncate">GitHub Profile</span>
          </a>
        )}

        {portfolio && (
          <a
            href={portfolio}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-slate-600 hover:text-primary-600 transition-colors"
          >
            <Globe className="w-4 h-4 text-emerald-600" />
            <span className="truncate">Personal Portfolio</span>
          </a>
        )}
      </div>
    </Card>
  );
};
