import { useState } from "react";
import {
  History,
  ExternalLink,
  BarChart2,
  Copy,
  Check,
  Trash2,
  ChevronDown,
  ChevronUp,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useHistory, removeFromHistory, clearHistory } from "../hooks/useHistory";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { SkeletonBlock } from "./LoadingSpinner";

export default function HistoryPanel() {
  const { data: history, isLoading } = useHistory();
  const queryClient = useQueryClient();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function copy(shortUrl: string, id: string) {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedId(id);
      toast.success("Copied!");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("Copy failed.");
    }
  }

  function handleRemove(id: string) {
    removeFromHistory(id);
    queryClient.invalidateQueries({ queryKey: ["history"] });
  }

  function handleClear() {
    clearHistory();
    queryClient.invalidateQueries({ queryKey: ["history"] });
    toast.success("History cleared.");
  }

  const hasHistory = history && history.length > 0;

  if (!hasHistory && !isLoading) return null;

  return (
    <div className="glass-card animate-fade-in max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
        <button
          onClick={() => setIsCollapsed((v) => !v)}
          className="flex items-center gap-2 text-sm font-semibold text-white hover:text-brand-300 transition-colors"
          aria-expanded={!isCollapsed}
        >
          <History className="w-4 h-4 text-brand-400" />
          Session History
          {hasHistory && (
            <span className="badge bg-brand-500/20 text-brand-400 border border-brand-500/20">
              {history.length}
            </span>
          )}
          {isCollapsed ? (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {hasHistory && !isCollapsed && (
          <button
            onClick={handleClear}
            className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-red-400 transition-colors"
            aria-label="Clear all history"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear all
          </button>
        )}
      </div>

      {/* List */}
      {!isCollapsed && (
        <div className="divide-y divide-white/5">
          {isLoading ? (
            <div className="p-5 space-y-3">
              {[1, 2, 3].map((i) => (
                <SkeletonBlock key={i} className="h-12" />
              ))}
            </div>
          ) : (
            history?.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center gap-3 px-5 py-3.5 hover:bg-white/3 transition-colors group"
              >
                {/* URL info */}
                <div className="flex-1 min-w-0">
                  <a
                    href={entry.shortUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-brand-400 hover:text-brand-300 transition-colors truncate block"
                  >
                    {entry.shortUrl}
                  </a>
                  <p className="text-xs text-slate-600 truncate mt-0.5">
                    {entry.longUrl}
                  </p>
                </div>

                {/* Expiry tag */}
                {entry.expiresAt && (
                  <span className="hidden sm:block text-xs text-amber-500/70 shrink-0">
                    Exp{" "}
                    {new Date(entry.expiresAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                )}

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => copy(entry.shortUrl, entry.id)}
                    className="rounded-md p-1.5 text-slate-500 hover:text-brand-400 hover:bg-brand-500/10 transition-all"
                    aria-label="Copy short URL"
                  >
                    {copiedId === entry.id ? (
                      <Check className="w-3.5 h-3.5 text-green-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <a
                    href={entry.shortUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md p-1.5 text-slate-500 hover:text-white hover:bg-white/10 transition-all"
                    aria-label="Open link"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <Link
                    to={`/stats/${entry.code}`}
                    className="rounded-md p-1.5 text-slate-500 hover:text-violet-400 hover:bg-violet-500/10 transition-all"
                    aria-label="View analytics"
                  >
                    <BarChart2 className="w-3.5 h-3.5" />
                  </Link>

                  <button
                    onClick={() => handleRemove(entry.id)}
                    className="rounded-md p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                    aria-label="Remove from history"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
