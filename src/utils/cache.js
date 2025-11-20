// simple in-memory cache with stale-on-error
const cache = new Map(); // key -> { ts, ttl, data }

export function clearCache() { cache.clear(); }

export async function cached(key, ttlMs, fetcher) {
  const now = Date.now();
  const hit = cache.get(key);
  if (hit && now - hit.ts < hit.ttl) return hit.data;
  try {
    const data = await fetcher();
    cache.set(key, { ts: now, ttl: ttlMs, data });
    return data;
  } catch (e) {
    if (hit) return hit.data; // serve stale
    throw e;
  }
}
