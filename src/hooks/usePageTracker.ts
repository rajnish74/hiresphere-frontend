import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { trackAnalyticsEvent } from "@/services/analyticsService";

export function usePageTracker(): void {
  const { pathname } = useLocation();
  const lastPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname === lastPathRef.current) return;
    lastPathRef.current = pathname;

    // Skip tracking internal admin pages so metrics reflect real user traffic.
    if (pathname.startsWith("/admin")) return;

    trackAnalyticsEvent("PAGE_VIEW", pathname);

    if (/^\/jobs\/\d+/.test(pathname)) {
      trackAnalyticsEvent("JOB_VIEW", pathname);
    }
  }, [pathname]);
}
