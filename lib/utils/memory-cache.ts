/**
 * Chota in-memory TTL cache (server side).
 * Public (logged-out) property listing queries ke liye, taake har visitor par
 * DB hit na ho. Property create/update/delete par cacheClearPrefix() se clear hota hai.
 */

type Item = { value: unknown; expiresAt: number };

const g = globalThis as unknown as { __memCache?: Map<string, Item> };
const cache: Map<string, Item> = g.__memCache ?? (g.__memCache = new Map());

const MAX_ITEMS = 500;

export function cacheGet<T>(key: string): T | undefined {
  const item = cache.get(key);
  if (!item) return undefined;
  if (item.expiresAt <= Date.now()) {
    cache.delete(key);
    return undefined;
  }
  return item.value as T;
}

export function cacheSet(key: string, value: unknown, ttlMs: number): void {
  if (cache.size >= MAX_ITEMS) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export function cacheClearPrefix(prefix: string): void {
  for (const k of cache.keys()) {
    if (k.startsWith(prefix)) cache.delete(k);
  }
}