import React, { useRef, useState } from "react";
import { Building2, Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { mediaService } from "@/services/mediaService";
import { getErrorMessage } from "@/lib/errors";

interface Props {
  companyId: number;
  companyName: string;
}

export const CompanyLogoUploader: React.FC<Props> = ({
  companyId,
  companyName,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [logoUrl, setLogoUrl] = useState<string>(() =>
    mediaService.companyLogoUrlFor(companyId),
  );
  const [hasImage, setHasImage] = useState(true);
  const [uploading, setUploading] = useState(false);

  const handleSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Logo must be 2 MB or smaller.");
      return;
    }
    setUploading(true);
    try {
      const nextUrl = await mediaService.uploadCompanyLogo(file);
      setLogoUrl(nextUrl);
      setHasImage(true);
      toast.success("Company logo updated!");
      window.dispatchEvent(new Event("hiresphere:media-updated"));
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not upload company logo."));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4">
      <div className="relative w-14 h-14 rounded-2xl bg-primary-50 border border-primary-100 flex items-center justify-center overflow-hidden shrink-0">
        {hasImage ? (
          <img
            src={logoUrl}
            alt={companyName}
            onError={() => setHasImage(false)}
            className="w-full h-full object-cover"
          />
        ) : (
          <Building2 className="w-6 h-6 text-primary-600" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-slate-900">{companyName} Logo</p>
        <p className="text-[11px] text-slate-500">
          PNG, JPEG, or WebP · Max 2 MB · Stored persistently on HireSphere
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
        {uploading ? "Uploading..." : "Upload Logo"}
      </button>
    </div>
  );
};
