import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { trackAnalyticsEvent } from "@/services/analyticsService";

export function usePageTracker(): void {
  const { pathname } = useLocation();
  const lastPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname === lastPathRef.current) return;
    lastPathRef.current = pathname;

    if (pathname.startsWith("/admin")) return;

    trackAnalyticsEvent("PAGE_VIEW", pathname);

    if (/^\/jobs\/\d+\/apply/.test(pathname)) {
      trackAnalyticsEvent("APPLY_START", pathname);
    } else if (/^\/jobs\/\d+$/.test(pathname)) {
      trackAnalyticsEvent("JOB_VIEW", pathname);
    }
  }, [pathname]);
}
