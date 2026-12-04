export const API_URLS = {
  rates: "https://open.er-api.com/v6/latest",
  holidays: "https://date.nager.at/api/v3/PublicHolidays",
  unsplash: "https://api.unsplash.com",
};

export const CACHE_TTL = {
  countries: 24 * 60 * 60 * 1000,
  rates: 60 * 60 * 1000,
  holidays: 24 * 60 * 60 * 1000,
  photos: 24 * 60 * 60 * 1000,
};

export let UNSPLASH_ACCESS_KEY = "";
try {
  const localConfigUrl = new URL("./config.local.js", import.meta.url);
  const localConfigResponse = await fetch(localConfigUrl, { method: "HEAD" });
  if (localConfigResponse.ok) {
    const localConfig = await import(localConfigUrl.href);
    UNSPLASH_ACCESS_KEY = localConfig.UNSPLASH_ACCESS_KEY || "";
  }
} catch { /* Unsplash is an optional enrichment. */ }
export const DEFAULT_BASE_CURRENCY = "XAF";
export const REGIONS = ["Africa", "Americas", "Asia", "Europe", "Oceania"];