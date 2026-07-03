interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: "w-4 h-4 border-2",
  md: "w-6 h-6 border-2",
  lg: "w-10 h-10 border-[3px]",
};

export default function LoadingSpinner({
  size = "md",
  className = "",
}: LoadingSpinnerProps) {
  return (
    <div
      className={`${sizeMap[size]} rounded-full border-white/20 border-t-brand-400 animate-spin ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
}

/** Full-page centered spinner */
export function PageSpinner() {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
      <LoadingSpinner size="lg" />
      <p className="text-sm text-slate-500 animate-pulse">Loading…</p>
    </div>
  );
}

/** Skeleton shimmer block */
export function SkeletonBlock({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div className={`shimmer rounded-lg bg-white/5 ${className}`} />
  );
}
