import { Link2, Zap, BarChart2, Clock, Shield, Copy } from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Instant Shortening",
    desc: "Paste your URL and get a short link in milliseconds.",
  },
  {
    icon: BarChart2,
    title: "Click Analytics",
    desc: "Track every click with browser, device, and referrer data.",
  },
  {
    icon: Link2,
    title: "Custom Aliases",
    desc: "Create memorable short links with your own custom slug.",
  },
  {
    icon: Clock,
    title: "Expiring Links",
    desc: "Set an expiry date so links automatically stop working.",
  },
  {
    icon: Copy,
    title: "QR Codes",
    desc: "Every short link comes with a scannable QR code.",
  },
  {
    icon: Shield,
    title: "Rate Protected",
    desc: "Built-in rate limiting keeps the service fair and fast.",
  },
];

export default function Hero() {
  return (
    <div className="relative text-center py-20 px-4">
      {/* Decorative glowing orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-brand-600/10 blur-3xl" />
        <div className="absolute top-10 left-1/4 w-72 h-72 rounded-full bg-violet-600/10 blur-3xl" />
      </div>

      <div className="relative z-10 animate-fade-in">
        {/* Pill badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1.5 text-sm font-medium text-brand-300 mb-6">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
          </span>
          Free &amp; Open — No Sign-up Required
        </div>

        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white mb-6">
          Shorten.{" "}
          <span className="bg-gradient-to-r from-brand-400 to-violet-400 bg-clip-text text-transparent">
            Share.
          </span>{" "}
          Track.
        </h1>

        <p className="max-w-2xl mx-auto text-lg sm:text-xl text-slate-400 leading-relaxed mb-12">
          Turn long, ugly URLs into short, memorable links — with built-in
          analytics, custom aliases, QR codes, and optional expiration dates.
          All free, no account needed.
        </p>

        {/* Feature pills */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-3xl mx-auto">
          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="glass-card p-4 text-left hover:border-brand-500/30 transition-all duration-300 hover:bg-white/8 group"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <Icon className="w-4 h-4 text-brand-400 group-hover:text-violet-400 transition-colors" />
                <span className="text-sm font-semibold text-slate-200">
                  {title}
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
