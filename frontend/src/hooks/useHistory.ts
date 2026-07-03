import { useQuery, useQueryClient } from "@tanstack/react-query";
import { HistoryEntry } from "../types";

const STORAGE_KEY = "snip_history";
const MAX_HISTORY = 50;

/** Reads history from localStorage */
export function getHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

/** Prepends an entry to localStorage history */
export function addToHistory(entry: HistoryEntry): void {
  const current = getHistory();
  const updated = [entry, ...current.filter((e) => e.id !== entry.id)].slice(
    0,
    MAX_HISTORY
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

/** Removes a single entry from history */
export function removeFromHistory(id: string): void {
  const updated = getHistory().filter((e) => e.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

/** Clears all history */
export function clearHistory(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * React Query hook that reads localStorage history.
 * Backed by a simple query so components can invalidate + re-render.
 */
export function useHistory() {
  return useQuery<HistoryEntry[]>({
    queryKey: ["history"],
    queryFn: getHistory,
    staleTime: Infinity, // Only refetch when explicitly invalidated
  });
}

/** Returns the queryClient invalidation helper (for use outside components) */
export { useQueryClient };
