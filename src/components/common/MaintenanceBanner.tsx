import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Megaphone, X } from "lucide-react";
import { platformFlagService } from "@/services/platformFlagService";

export const MaintenanceBanner: React.FC = () => {
  const [dismissedMsg, setDismissedMsg] = useState<string | null>(null);

  const { data } = useQuery({
    queryKey: ["public", "platform-config"],
    queryFn: platformFlagService.getPublicConfig,
    staleTime: 30_000,
    refetchInterval: 60_000,
    retry: false,
  });

  if (
    !data?.maintenanceBannerEnabled ||
    !data.maintenanceBannerMessage ||
    dismissedMsg === data.maintenanceBannerMessage
  ) {
    return null;
  }

  return (
    <div className="relative z-40 flex items-center justify-center gap-2 bg-amber-500 px-4 py-2 text-center text-xs font-semibold text-white shadow-xs">
      <Megaphone className="h-3.5 w-3.5 shrink-0" />
      <span>{data.maintenanceBannerMessage}</span>
      <button
        type="button"
        onClick={() => setDismissedMsg(data.maintenanceBannerMessage)}
        className="ml-2 cursor-pointer rounded p-0.5 text-white/80 hover:bg-white/20 hover:text-white"
        aria-label="Dismiss announcement"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
