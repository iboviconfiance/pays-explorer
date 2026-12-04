import { API_URLS, CACHE_TTL, UNSPLASH_ACCESS_KEY } from "../config.js?unsplash-key-v2";
import { ApiClient } from "./apiClient.js";

const client = new ApiClient();

export const photosApi = {
  async searchCountry(countryName) {
    if (UNSPLASH_ACCESS_KEY) {
      try {
        const photos = await searchUnsplash(countryName);
        if (photos.length) return photos;
      } catch {
        // Use the no-key Commons source when Unsplash fails or rate-limits the app.
      }
    }
    return searchCommons(countryName);
  },
};

async function searchUnsplash(countryName) {
  const params = new URLSearchParams({
    query: `${countryName} landscape`,
    per_page: "9",
    orientation: "landscape",
  });
  const data = await client.getJson(`${API_URLS.unsplash}/search/photos?${params}`, {
    cacheKey: `photos:unsplash:${countryName.toLowerCase()}`,
    ttl: CACHE_TTL.photos,
    headers: { Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}` },
  });
  return (data.results || []).map((photo) => ({
    id: photo.id,
    image: photo.urls?.regular,
    description: photo.alt_description || `${countryName} landscape`,
    photographer: photo.user?.name || "Unsplash photographer",
    photographerUrl: withUnsplashAttribution(photo.user?.links?.html),
    photoUrl: withUnsplashAttribution(photo.links?.html),
    license: "Unsplash License",
    licenseUrl: "https://unsplash.com/license",
    sourceName: "Unsplash",
  })).filter((photo) => photo.image);
}

async function searchCommons(countryName) {
    const params = new URLSearchParams({
      action: "query",
      generator: "search",
      gsrsearch: `intitle:${countryName} landscape filetype:bitmap`,
      gsrnamespace: "6",
      gsrlimit: "9",
      prop: "imageinfo",
      iiprop: "url|extmetadata",
      iiurlwidth: "1200",
      format: "json",
      origin: "*",
    });
    const data = await client.getJson(`${API_URLS.commons}?${params}`, {
      cacheKey: `photos:commons:${countryName.toLowerCase()}`,
      ttl: CACHE_TTL.photos,
    });
    const pages = Object.values(data.query?.pages || {});
    return pages.map((page) => {
      const image = page.imageinfo?.[0];
      if (!image?.thumburl) return null;
      const metadata = image.extmetadata || {};
      const artistMarkup = metadata.Artist?.value || metadata.Credit?.value || "Unknown author";
      const artist = new DOMParser().parseFromString(artistMarkup, "text/html").body.textContent.trim();
      const license = metadata.LicenseShortName?.value || "See source license";
      const licenseUrl = metadata.LicenseUrl?.value || image.descriptionurl;
      return {
        id: page.pageid,
        image: image.thumburl,
        description: metadata.ImageDescription?.value
          ? new DOMParser().parseFromString(metadata.ImageDescription.value, "text/html").body.textContent.trim()
          : page.title.replace(/^File:/, "").replace(/\.[^.]+$/, ""),
        photographer: artist || "Unknown author",
        photographerUrl: image.descriptionurl,
        photoUrl: image.descriptionurl,
        license,
        licenseUrl,
        sourceName: "Wikimedia Commons",
      };
    }).filter(Boolean);
}

function withUnsplashAttribution(url) {
  if (!url) return "https://unsplash.com/?utm_source=pays_explorer&utm_medium=referral";
  const attributedUrl = new URL(url);
  attributedUrl.searchParams.set("utm_source", "pays_explorer");
  attributedUrl.searchParams.set("utm_medium", "referral");
  return attributedUrl.toString();
}