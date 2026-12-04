import { API_URLS, CACHE_TTL, UNSPLASH_ACCESS_KEY } from "../config.js";
import { ApiClient } from "./apiClient.js";

const client = new ApiClient();

export const photosApi = {
  async searchCountry(countryName) {
    if (!UNSPLASH_ACCESS_KEY) return [];
    const query = encodeURIComponent(`${countryName} landscape`);
    const data = await client.getJson(`${API_URLS.unsplash}/search/photos?query=${query}&per_page=9&orientation=landscape`, {
      cacheKey: `photos:${countryName.toLowerCase()}`,
      ttl: CACHE_TTL.photos,
      headers: { Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}` },
    });
    return (data.results || []).map((photo) => ({
      id: photo.id,
      image: photo.urls?.regular,
      description: photo.alt_description || `${countryName} landscape`,
      photographer: photo.user?.name || "Unsplash photographer",
      photographerUrl: photo.user?.links?.html || "https://unsplash.com",
      photoUrl: photo.links?.html || "https://unsplash.com",
    })).filter((photo) => photo.image);
  },
};