export const API_URLS = {
  rates: "https://open.er-api.com/v6/latest",
  holidays: "https://date.nager.at/api/v3/PublicHolidays",
  commons: "https://commons.wikimedia.org/w/api.php",
};

export const CACHE_TTL = {
  countries: 24 * 60 * 60 * 1000,
  rates: 60 * 60 * 1000,
  holidays: 24 * 60 * 60 * 1000,
  photos: 24 * 60 * 60 * 1000,
};

export const DEFAULT_BASE_CURRENCY = "XAF";
export const REGIONS = ["Africa", "Americas", "Asia", "Europe", "Oceania"];