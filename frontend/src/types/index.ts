/** Shared TypeScript types used across the frontend */

export interface UrlRecord {
  id: string;
  code: string;
  longUrl: string;
  customAlias: string | null;
  createdAt: string;
  expiresAt: string | null;
  shortUrl: string;
}

export interface ShortenRequest {
  longUrl: string;
  customAlias?: string;
  expiresAt?: string;
}

export interface ShortenResponse extends UrlRecord {}

export interface ClicksByDay {
  [date: string]: number;
}

export interface ReferrerStat {
  referrer: string;
  count: number;
}

export interface BrowserStat {
  browser: string;
  count: number;
}

export interface DeviceStat {
  device: string;
  count: number;
}

export interface OsStat {
  os: string;
  count: number;
}

export interface Analytics {
  totalClicks: number;
  clicksByDay: ClicksByDay;
  topReferrers: ReferrerStat[];
  browsers: BrowserStat[];
  devices: DeviceStat[];
  operatingSystems: OsStat[];
}

export interface StatsResponse {
  url: UrlRecord;
  analytics: Analytics;
}

export interface ApiError {
  error: string;
  details?: { field: string; message: string }[];
}

/** A history entry stored in localStorage */
export interface HistoryEntry {
  id: string;
  code: string;
  longUrl: string;
  shortUrl: string;
  customAlias: string | null;
  createdAt: string;
  expiresAt: string | null;
}
