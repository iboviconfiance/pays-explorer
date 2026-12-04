import { cache } from "../services/cache.js";

export class ApiClient {
  async getJson(url, { cacheKey = url, ttl = 0, headers = {} } = {}) {
    if (ttl) {
      const cached = cache.get(cacheKey);
      if (cached !== null) return cached;
    }
    let response;
    try {
      response = await fetch(url, { headers, signal: AbortSignal.timeout(12000) });
    } catch (error) {
      throw new Error(error.name === "TimeoutError" ? "The request took too long." : "Could not reach the data service.");
    }
    if (!response.ok) throw new Error(`The data service returned ${response.status}.`);
    const data = await response.json();
    if (ttl) cache.set(cacheKey, data, ttl);
    return data;
  }

  async getText(url, { cacheKey = url, ttl = 0, headers = {} } = {}) {
    if (ttl) {
      const cached = cache.get(cacheKey);
      if (cached !== null) return cached;
    }
    let response;
    try {
      response = await fetch(url, { headers, signal: AbortSignal.timeout(12000) });
    } catch (error) {
      throw new Error(error.name === "TimeoutError" ? "The request took too long." : "Could not reach the data service.");
    }
    if (!response.ok) throw new Error(`The data service returned ${response.status}.`);
    const data = await response.text();
    if (ttl) cache.set(cacheKey, data, ttl);
    return data;
  }
}