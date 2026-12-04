import { API_URLS, CACHE_TTL } from "../config.js";
import { ApiClient } from "./apiClient.js";

const client = new ApiClient();

export const photosApi = {
  async searchCountry(countryName) {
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
      };
    }).filter(Boolean);
  },
};