/**
 * Lightweight in-memory LRU-style cache for URL lookups.
 * Avoids a DB hit on every redirect for popular links.
 * Evicts least-recently-used entries when the cache is full.
 */

interface CacheEntry {
  longUrl: string;
  expiresAt: Date | null;
  /** Wall-clock time when this cache entry itself expires */
  cachedAt: number;
}

const CACHE_MAX_SIZE = 500;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

/** Ordered map — oldest entries are at the front */
const store = new Map<string, CacheEntry>();

/**
 * Returns the cached long URL for a code, or null on miss / expiry.
 */
export function cacheGet(code: string): string | null {
  const entry = store.get(code);
  if (!entry) return null;

  // Evict stale cache entries based on Cache TTL
  if (Date.now() - entry.cachedAt > CACHE_TTL_MS) {
    store.delete(code);
    return null;
  }

  // Evict stale cache entries based on URL expiry date
  if (entry.expiresAt && entry.expiresAt < new Date()) {
    store.delete(code);
    return null;
  }

  // LRU: move accessed entry to the end
  store.delete(code);
  store.set(code, entry);

  return entry.longUrl;
}

/**
 * Stores a URL in the cache, evicting the oldest entry if full.
 */
export function cacheSet(
  code: string,
  longUrl: string,
  expiresAt: Date | null
): void {
  // Evict oldest entry if at capacity
  if (store.size >= CACHE_MAX_SIZE) {
    const firstKey = store.keys().next().value;
    if (firstKey) store.delete(firstKey);
  }

  store.set(code, { longUrl, expiresAt, cachedAt: Date.now() });
}

/**
 * Removes a specific code from the cache (e.g. after expiry detected).
 */
export function cacheDelete(code: string): void {
  store.delete(code);
}

/** Returns the current number of cached entries (for debugging). */
export function cacheSize(): number {
  return store.size;
}
