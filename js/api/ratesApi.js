import { API_URLS, CACHE_TTL } from "../config.js";
import { ApiClient } from "./apiClient.js";

const client = new ApiClient();

export const ratesApi = {
  async getRates(baseCurrency) {
    const code = baseCurrency.toUpperCase();
    const data = await client.getJson(`${API_URLS.rates}/${encodeURIComponent(code)}`, {
      cacheKey: `rates:${code}`,
      ttl: CACHE_TTL.rates,
    });
    if (data.result !== "success" || !data.rates) throw new Error("Live exchange rates are unavailable for this currency.");
    return data.rates;
  },
};