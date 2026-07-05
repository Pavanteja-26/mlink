import { useState } from "react";
import {
  Copy,
  Check,
  ExternalLink,
  BarChart2,
  QrCode,
  Calendar,
  X,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ShortenResponse } from "../types";

interface ResultCardProps {
  result: ShortenResponse;
  onDismiss?: () => void;
}

export default function ResultCard({ result, onDismiss }: ResultCardProps) {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);

  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(result.shortUrl);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Copy failed — please select the link manually.");
    }
  }

  const isExpiring = Boolean(result.expiresAt);
  const expiryDate = result.expiresAt
    ? new Date(result.expiresAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div className="max-w-2xl mx-auto animate-slide-up">
      {/* Outer glow */}
      <div className="relative rounded-2xl p-[1px] bg-gradient-to-r from-brand-500 to-violet-500 shadow-2xl shadow-brand-500/20">
        <div className="rounded-2xl bg-slate-900 p-6 sm:p-7">
          {/* Header */}
          <div className="flex items-start justify-between mb-5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500/15 border border-green-500/30">
                <Check className="w-4 h-4 text-green-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Link created!
                </p>
                <p className="text-xs text-slate-500">Ready to share</p>
              </div>
            </div>
            {onDismiss && (
              <button
                onClick={onDismiss}
                className="text-slate-600 hover:text-slate-400 transition-colors"
                aria-label="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Short URL display */}
          <div className="rounded-xl bg-slate-800/60 border border-white/5 p-4 mb-4">
            <p className="text-xs text-slate-500 mb-2 font-medium uppercase tracking-wider">
              Your short link
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={copyToClipboard}
                title="Click to copy"
                className="flex-1 text-left text-lg font-bold text-brand-400 hover:text-brand-300 transition-colors truncate cursor-pointer"
              >
                {result.shortUrl}
              </button>
              <button
                id="copy-btn"
                onClick={copyToClipboard}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200 ${
                  copied
                    ? "bg-green-500/20 text-green-400 border border-green-500/30"
                    : "bg-brand-500/20 text-brand-300 border border-brand-500/30 hover:bg-brand-500/30"
                }`}
                aria-label="Copy short URL"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>

            {/* Original URL */}
            <p className="mt-3 text-xs text-slate-600 truncate">
              <span className="text-slate-500">Original: </span>
              {result.longUrl}
            </p>
          </div>

          {/* Meta tags */}
          <div className="flex flex-wrap gap-2 mb-5">
            {result.customAlias && (
              <span className="badge bg-violet-500/10 border border-violet-500/20 text-violet-400">
                Custom alias: {result.customAlias}
              </span>
            )}
            {isExpiring && (
              <span className="badge bg-amber-500/10 border border-amber-500/20 text-amber-400">
                <Calendar className="w-3 h-3" />
                Expires {expiryDate}
              </span>
            )}
            <span className="badge bg-slate-500/10 border border-slate-500/20 text-slate-400">
              Code: {result.code}
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2">
            <a
              href={result.shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-xs py-2"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Test link
            </a>

            <Link
              to={`/stats/${result.code}`}
              className="btn-secondary text-xs py-2"
            >
              <BarChart2 className="w-3.5 h-3.5" />
              View analytics
            </Link>

            <button
              onClick={() => setShowQr((v) => !v)}
              className="btn-secondary text-xs py-2"
              aria-expanded={showQr}
            >
              <QrCode className="w-3.5 h-3.5" />
              {showQr ? "Hide QR" : "Show QR"}
            </button>
          </div>

          {/* QR Code panel */}
          {showQr && (
            <div className="mt-4 flex flex-col items-center gap-3 animate-slide-down">
              <div className="rounded-xl bg-white p-4 shadow-xl">
                <QRCodeSVG
                  value={result.shortUrl}
                  size={180}
                  level="M"
                  bgColor="#ffffff"
                  fgColor="#1e1b4b"
                  includeMargin={false}
                />
              </div>
              <p className="text-xs text-slate-500">
                Scan with any camera app to open the link
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
