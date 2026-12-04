export const API_URLS = {
  rates: "https://open.er-api.com/v6/latest",
  holidays: "https://date.nager.at/api/v3/PublicHolidays",
  commons: "https://commons.wikimedia.org/w/api.php",
  unsplash: "https://api.unsplash.com",
  worldBank: "https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL",
  timeZones: "https://raw.githubusercontent.com/eggert/tz/main/zone1970.tab",
  wikidata: "https://query.wikidata.org/sparql",
};

export const CACHE_TTL = {
  countries: 24 * 60 * 60 * 1000,
  rates: 60 * 60 * 1000,
  holidays: 24 * 60 * 60 * 1000,
  photos: 24 * 60 * 60 * 1000,
  population: 7 * 24 * 60 * 60 * 1000,
  countryMetadata: 30 * 24 * 60 * 60 * 1000,
};

export const UNSPLASH_ACCESS_KEY = "LV65SHq_Esv1sZmhtmChJaO_p1PQN_gPRp-5xZW0uSE";
export const DEFAULT_BASE_CURRENCY = "XAF";
export const REGIONS = ["Africa", "Americas", "Asia", "Europe", "Oceania"];