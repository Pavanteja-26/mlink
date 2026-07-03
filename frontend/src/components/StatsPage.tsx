import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  ExternalLink,
  MousePointerClick,
  Calendar,
  Globe,
  Monitor,
  Smartphone,
  RefreshCw,
  Copy,
  Check,
} from "lucide-react";
import { useStats } from "../hooks/useStats";
import { PageSpinner, SkeletonBlock } from "./LoadingSpinner";
import { useState } from "react";
import toast from "react-hot-toast";

export default function StatsPage() {
  const { code } = useParams<{ code: string }>();
  const { data, isLoading, isError, error, refetch, isFetching } = useStats(
    code ?? ""
  );
  const [copied, setCopied] = useState(false);

  async function copyUrl() {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(data.url.shortUrl);
      setCopied(true);
      toast.success("Copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Copy failed.");
    }
  }

  if (isLoading) return <PageSpinner />;

  if (isError) {
    return (
      <div className="max-w-2xl mx-auto py-20 text-center animate-fade-in">
        <div className="text-6xl mb-4">🔗</div>
        <h1 className="text-2xl font-bold text-white mb-2">Link not found</h1>
        <p className="text-slate-400 mb-6">
          {error?.message ?? "This short link doesn't exist or has expired."}
        </p>
        <Link to="/" className="btn-primary">
          <ArrowLeft className="w-4 h-4" /> Back to home
        </Link>
      </div>
    );
  }

  if (!data) return null;

  const { url, analytics } = data;

  // Build sorted click-by-day array (last 30 days)
  const today = new Date();
  const dayLabels: string[] = [];
  const dayCounts: number[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    dayLabels.push(
      d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    );
    dayCounts.push(analytics.clicksByDay[key] ?? 0);
  }
  const maxDay = Math.max(...dayCounts, 1);

  const isExpired = url.expiresAt ? new Date(url.expiresAt) < new Date() : false;

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 animate-fade-in">
      {/* Back nav */}
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to home
      </Link>

      {/* Page title */}
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-black text-white mb-1">
            Link Analytics
          </h1>
          <div className="flex items-center gap-2 flex-wrap">
            <a
              href={url.shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-400 hover:text-brand-300 font-semibold transition-colors"
            >
              {url.shortUrl}
            </a>
            <button
              onClick={copyUrl}
              className="text-slate-600 hover:text-brand-400 transition-colors"
              aria-label="Copy short URL"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-green-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
            {isExpired && (
              <span className="badge bg-red-500/10 border border-red-500/20 text-red-400">
                Expired
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-600 truncate max-w-lg">
            → {url.longUrl}
          </p>
        </div>

        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="btn-secondary text-xs"
          aria-label="Refresh analytics"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <KpiCard
          label="Total clicks"
          value={analytics.totalClicks.toLocaleString()}
          icon={<MousePointerClick className="w-4 h-4 text-brand-400" />}
          highlight
        />
        <KpiCard
          label="Created"
          value={new Date(url.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
          icon={<Calendar className="w-4 h-4 text-violet-400" />}
        />
        <KpiCard
          label="Expires"
          value={
            url.expiresAt
              ? new Date(url.expiresAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              : "Never"
          }
          icon={<Calendar className="w-4 h-4 text-amber-400" />}
        />
        <KpiCard
          label="Top browser"
          value={analytics.browsers[0]?.browser ?? "—"}
          icon={<Globe className="w-4 h-4 text-emerald-400" />}
        />
      </div>

      {/* Clicks per day chart */}
      <div className="glass-card p-5 mb-6">
        <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <MousePointerClick className="w-4 h-4 text-brand-400" />
          Clicks — last 30 days
        </h2>
        {analytics.totalClicks === 0 ? (
          <EmptyState message="No clicks yet. Share your link to start tracking!" />
        ) : (
          <div className="flex items-end gap-0.5 h-32 overflow-x-auto pb-2">
            {dayCounts.map((count, i) => (
              <div
                key={i}
                title={`${dayLabels[i]}: ${count} click${count !== 1 ? "s" : ""}`}
                className="flex-1 min-w-[6px] rounded-t-sm bg-gradient-to-t from-brand-600 to-violet-500 opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
                style={{
                  height: `${(count / maxDay) * 100}%`,
                  minHeight: count > 0 ? "4px" : "1px",
                }}
              />
            ))}
          </div>
        )}
        <div className="flex justify-between mt-1 text-xs text-slate-600">
          <span>{dayLabels[0]}</span>
          <span>Today</span>
        </div>
      </div>

      {/* Bottom grid: referrers + browsers + devices + OS */}
      <div className="grid sm:grid-cols-2 gap-4">
        {/* Referrers */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <ExternalLink className="w-4 h-4 text-violet-400" />
            Top referrers
          </h2>
          {analytics.topReferrers.length === 0 ? (
            <EmptyState message="No referrer data yet." />
          ) : (
            <BarList
              items={analytics.topReferrers.map((r) => ({
                label: r.referrer,
                value: r.count,
              }))}
              total={analytics.totalClicks}
              color="brand"
            />
          )}
        </div>

        {/* Browsers */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Globe className="w-4 h-4 text-emerald-400" />
            Browsers
          </h2>
          {analytics.browsers.length === 0 ? (
            <EmptyState message="No browser data yet." />
          ) : (
            <BarList
              items={analytics.browsers.map((b) => ({
                label: b.browser,
                value: b.count,
              }))}
              total={analytics.totalClicks}
              color="violet"
            />
          )}
        </div>

        {/* Devices */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-amber-400" />
            Devices
          </h2>
          {analytics.devices.length === 0 ? (
            <EmptyState message="No device data yet." />
          ) : (
            <BarList
              items={analytics.devices.map((d) => ({
                label:
                  d.device.charAt(0).toUpperCase() + d.device.slice(1),
                value: d.count,
              }))}
              total={analytics.totalClicks}
              color="amber"
            />
          )}
        </div>

        {/* Operating Systems */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Monitor className="w-4 h-4 text-sky-400" />
            Operating Systems
          </h2>
          {analytics.operatingSystems.length === 0 ? (
            <EmptyState message="No OS data yet." />
          ) : (
            <BarList
              items={analytics.operatingSystems.map((o) => ({
                label: o.os,
                value: o.count,
              }))}
              total={analytics.totalClicks}
              color="sky"
            />
          )}
        </div>
      </div>
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────

interface KpiCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  highlight?: boolean;
}

function KpiCard({ label, value, icon, highlight }: KpiCardProps) {
  return (
    <div
      className={`glass-card p-4 ${highlight ? "border-brand-500/20" : ""}`}
    >
      <div className="flex items-center gap-1.5 mb-2">
        {icon}
        <span className="text-xs font-medium text-slate-500">{label}</span>
      </div>
      <p
        className={`text-2xl font-black ${
          highlight ? "text-brand-300" : "text-white"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

const colorMap: Record<string, string> = {
  brand: "bg-brand-500",
  violet: "bg-violet-500",
  amber: "bg-amber-500",
  sky: "bg-sky-500",
};

interface BarListProps {
  items: { label: string; value: number }[];
  total: number;
  color: string;
}

function BarList({ items, total, color }: BarListProps) {
  const barColor = colorMap[color] ?? "bg-brand-500";
  return (
    <div className="space-y-2.5">
      {items.slice(0, 6).map(({ label, value }) => {
        const pct = total > 0 ? Math.round((value / total) * 100) : 0;
        return (
          <div key={label}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300 truncate max-w-[70%]">
                {label}
              </span>
              <span className="text-slate-500 shrink-0 ml-2">
                {value} ({pct}%)
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-white/5">
              <div
                className={`h-full rounded-full ${barColor} opacity-70 transition-all duration-500`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <p className="text-sm text-slate-600 py-4 text-center">{message}</p>
  );
}

// Skeleton loader for stats page
export function StatsPageSkeleton() {
  return (
    <div className="max-w-4xl mx-auto py-10 px-4 space-y-6">
      <SkeletonBlock className="h-8 w-48" />
      <div className="grid grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <SkeletonBlock key={i} className="h-20" />
        ))}
      </div>
      <SkeletonBlock className="h-48" />
      <div className="grid grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <SkeletonBlock key={i} className="h-40" />
        ))}
      </div>
    </div>
  );
}
