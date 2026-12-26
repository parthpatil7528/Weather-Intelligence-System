const cache = new Map();

export function cacheGet(key) {
  const item = cache.get(key);
  if (!item) return null;
  if (Date.now() > item.expiresAt) {
    cache.delete(key);
    return null;
  }
  return item.value;
}

export function cacheSet(key, value, ttlMs = 1000 * 60 * 10) {
  cache.set(key, {
    value,
    expiresAt: Date.now() + ttlMs
  });
}
