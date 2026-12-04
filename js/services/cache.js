const CACHE_KEY = "pe_cache";

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
  } catch {
    return {};
  }
}

export const cache = {
  get(key) {
    const entry = readCache()[key];
    if (!entry || Date.now() - entry.savedAt > entry.ttl) return null;
    return entry.value;
  },
  set(key, value, ttl) {
    const entries = readCache();
    entries[key] = { value, savedAt: Date.now(), ttl };
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(entries));
    } catch {
      return false;
    }
    return true;
  },
  clear() {
    localStorage.removeItem(CACHE_KEY);
  },
};