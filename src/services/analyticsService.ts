import { API_BASE_URL, apiClient } from "@/services/apiClient";
import { tokenStorage } from "@/lib/storage";

export type AnalyticsEventType =
  | "PAGE_VIEW"
  | "JOB_VIEW"
  | "APPLY_SUBMIT"
  | "SIGNUP"
  | "LOGIN"
  | "PLAN_UPGRADE";

export interface DailyPointDto {
  date: string;
  views: number;
  uniqueVisitors: number;
}

export interface TopPageRowDto {
  path: string;
  views: number;
  uniqueVisitors: number;
}

export interface DeviceShareDto {
  deviceType: string;
  visitors: number;
  percentage: number;
}

export interface FunnelStepDto {
  label: string;
  visitors: number;
  conversionPct: number;
}

export interface AnalyticsOverviewDto {
  rangeDays: number;
  todayViews: number;
  yesterdayViews: number;
  viewsDeltaPct: number;
  todayUniqueVisitors: number;
  yesterdayUniqueVisitors: number;
  visitorsDeltaPct: number;
  newVisitorsToday: number;
  returningVisitorsToday: number;
  newVisitorPct: number;
  returningVisitorPct: number;
  dau: number;
  wau: number;
  mau: number;
  stickinessPct: number;
  avgDailyViews: number;
  dailyTrend: DailyPointDto[];
  funnel: FunnelStepDto[];
  topPages: TopPageRowDto[];
  devices: DeviceShareDto[];
}

const VISITOR_KEY = "hs_vid";
const SESSION_KEY = "hs_sid";

function getOrCreateId(storage: Storage, key: string): string {
  try {
    const existing = storage.getItem(key);
    if (existing) return existing;
    const id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    storage.setItem(key, id);
    return id;
  } catch {
    return `anon_${Date.now()}`;
  }
}

function detectDevice(): "DESKTOP" | "MOBILE" | "TABLET" {
  const w = window.innerWidth;
  if (w < 768) return "MOBILE";
  if (w < 1024) return "TABLET";
  return "DESKTOP";
}

export function trackAnalyticsEvent(
  eventType: AnalyticsEventType,
  path: string,
): void {
  if (typeof window === "undefined") return;
  const payload = JSON.stringify({
    visitorId: getOrCreateId(window.localStorage, VISITOR_KEY),
    sessionId: getOrCreateId(window.sessionStorage, SESSION_KEY),
    eventType,
    path,
    deviceType: detectDevice(),
    referrer: document.referrer || undefined,
  });

  const url = `${API_BASE_URL}/public/analytics/track`;
  const token = tokenStorage.getAccessToken();

  // For anonymous requests, sendBeacon is fastest and non-blocking.
  if (!token && typeof navigator !== "undefined" && navigator.sendBeacon) {
    const blob = new Blob([payload], { type: "application/json" });
    if (navigator.sendBeacon(url, blob)) return;
  }

  void fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: payload,
    keepalive: true,
  }).catch(() => undefined);
}

export const analyticsService = {
  async getAdminOverview(days = 14): Promise<AnalyticsOverviewDto> {
    const res = await apiClient.get<{ data: AnalyticsOverviewDto }>(
      "/admin/analytics/overview",
      { params: { days } },
    );
    return res.data.data;
  },
};
