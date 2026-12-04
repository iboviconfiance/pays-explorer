import { API_URLS, CACHE_TTL } from "../config.js";
import { ApiClient } from "./apiClient.js";

const client = new ApiClient();

export const holidaysApi = {
  getForCountry(countryCode, year) {
    const code = countryCode.toUpperCase();
    return client.getJson(`${API_URLS.holidays}/${year}/${encodeURIComponent(code)}`, {
      cacheKey: `holidays:${code}:${year}`,
      ttl: CACHE_TTL.holidays,
    });
  },
};