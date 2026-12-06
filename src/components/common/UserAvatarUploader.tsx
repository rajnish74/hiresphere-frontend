import React, { useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { mediaService } from "@/services/mediaService";
import { getErrorMessage } from "@/lib/errors";
import { SmartAvatar } from "./SmartAvatar";

export const UserAvatarUploader: React.FC = () => {
  const { user, avatarUrl, updateAvatar } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  if (!user) return null;

  const initials =
    user.fullName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "HS";

  const src = avatarUrl || mediaService.avatarUrlFor(user.id);

  const handleSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Photo must be 2 MB or smaller.");
      return;
    }
    setUploading(true);
    try {
      const nextUrl = await mediaService.uploadAvatar(file);
      updateAvatar(nextUrl);
      toast.success("Profile photo updated!");
      window.dispatchEvent(new Event("hiresphere:media-updated"));
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not upload photo."));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4">
      <SmartAvatar
        src={src}
        initials={initials}
        alt={user.fullName}
        className="w-14 h-14 rounded-full bg-gradient-to-tr from-primary-600 to-violet-600 text-white font-bold text-base"
      />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-slate-900">{user.fullName}</p>
        <p className="text-[11px] text-slate-500">
          Upload your profile photo (PNG, JPEG, WebP · max 2 MB)
        </p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleSelect}
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer shrink-0"
      >
        {uploading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Camera className="w-3.5 h-3.5" />
        )}
        {uploading ? "Uploading..." : "Upload Photo"}
      </button>
    </div>
  );
};
