import { useState } from "react";
import { ChevronDown, ChevronUp, Link2, Calendar, Sparkles } from "lucide-react";
import { useShorten } from "../hooks/useShorten";
import LoadingSpinner from "./LoadingSpinner";
import toast from "react-hot-toast";
import { ShortenResponse } from "../types";

interface ShortenFormProps {
  onResult: (result: ShortenResponse) => void;
}

export default function ShortenForm({ onResult }: ShortenFormProps) {
  const [url, setUrl] = useState("");
  const [alias, setAlias] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [urlError, setUrlError] = useState("");

  const { mutate, isPending } = useShorten();

  /** Client-side URL validation before hitting the API */
  function validateUrl(value: string): boolean {
    setUrlError("");
    if (!value.trim()) {
      setUrlError("Please enter a URL.");
      return false;
    }
    try {
      const parsed = new URL(value);
      if (!["http:", "https:"].includes(parsed.protocol)) {
        setUrlError("URL must start with http:// or https://");
        return false;
      }
    } catch {
      setUrlError("Please enter a valid URL (e.g. https://example.com).");
      return false;
    }
    return true;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateUrl(url)) return;

    mutate(
      {
        longUrl: url.trim(),
        customAlias: alias.trim() || undefined,
        expiresAt: expiresAt || undefined,
      },
      {
        onSuccess: (data) => {
          onResult(data);
          setUrl("");
          setAlias("");
          setExpiresAt("");
          setShowAdvanced(false);
          toast.success("Short link created!");
        },
        onError: (err) => {
          toast.error(err.message);
        },
      }
    );
  }

  // Minimum date for the expiry picker = tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().slice(0, 16);

  return (
    <div className="glass-card gradient-border p-6 sm:p-8 animate-slide-up max-w-2xl mx-auto">
      <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <Link2 className="w-5 h-5 text-brand-400" />
        Shorten a URL
      </h2>

      <form onSubmit={handleSubmit} noValidate>
        {/* Main URL input */}
        <div className="mb-3">
          <div className="relative">
            <input
              id="url-input"
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (urlError) setUrlError("");
              }}
              placeholder="https://your-very-long-url.com/goes/here"
              className={`input-field pr-12 text-base ${
                urlError ? "border-red-500/60 focus:ring-red-500/20" : ""
              }`}
              disabled={isPending}
              autoFocus
              aria-label="URL to shorten"
              aria-describedby={urlError ? "url-error" : undefined}
            />
            {url && !isPending && (
              <button
                type="button"
                onClick={() => { setUrl(""); setUrlError(""); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors text-lg leading-none"
                aria-label="Clear URL"
              >
                ×
              </button>
            )}
          </div>
          {urlError && (
            <p id="url-error" className="mt-1.5 text-sm text-red-400 flex items-center gap-1">
              <span>⚠</span> {urlError}
            </p>
          )}
        </div>

        {/* Advanced options toggle */}
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-brand-400 transition-colors mb-4"
          aria-expanded={showAdvanced}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Advanced options
          {showAdvanced ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>

        {/* Collapsible advanced fields */}
        {showAdvanced && (
          <div className="grid sm:grid-cols-2 gap-3 mb-5 animate-slide-down">
            {/* Custom alias */}
            <div>
              <label
                htmlFor="alias-input"
                className="mb-1.5 block text-xs font-medium text-slate-400"
              >
                Custom alias
                <span className="ml-1 text-slate-600">(optional)</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm select-none">
                  mlink/
                </span>
                <input
                  id="alias-input"
                  type="text"
                  value={alias}
                  onChange={(e) => setAlias(e.target.value)}
                  placeholder="my-link"
                  className="input-field pl-12 text-sm"
                  disabled={isPending}
                  maxLength={30}
                  aria-label="Custom alias"
                />
              </div>
            </div>

            {/* Expiry date */}
            <div>
              <label
                htmlFor="expiry-input"
                className="mb-1.5 block text-xs font-medium text-slate-400"
              >
                <Calendar className="inline w-3 h-3 mr-1" />
                Expiry date
                <span className="ml-1 text-slate-600">(optional)</span>
              </label>
              <input
                id="expiry-input"
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                min={minDate}
                className="input-field text-sm [color-scheme:dark]"
                disabled={isPending}
                aria-label="Expiration date"
              />
            </div>
          </div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          id="shorten-btn"
          disabled={isPending}
          className="btn-primary w-full text-base py-3.5"
        >
          {isPending ? (
            <>
              <LoadingSpinner size="sm" />
              Shortening…
            </>
          ) : (
            <>
              <Link2 className="w-4 h-4" />
              Shorten URL
            </>
          )}
        </button>
      </form>
    </div>
  );
}
