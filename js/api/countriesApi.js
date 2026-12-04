import { SAMPLE_COUNTRIES } from "../data/sampleCountries.js";
import { API_URLS, CACHE_TTL } from "../config.js";
import { ApiClient } from "./apiClient.js";

const client = new ApiClient();
const POPULATION_YEAR = 2025;
const DRIVING_SIDE_QUERY = `SELECT ?iso3 ?sideLabel WHERE {
  ?country wdt:P298 ?iso3; wdt:P1622 ?side.
  ?side rdfs:label ?sideLabel.
  FILTER(LANG(?sideLabel) = "en")
}`;

export const countriesApi = {
  async getAll() {
    try {
      const response = await fetch(new URL("../data/countries.json", import.meta.url));
      if (!response.ok) throw new Error("The bundled country catalogue could not be loaded.");
      const bundledCountries = await response.json();
      if (!Array.isArray(bundledCountries)) throw new Error("The bundled country catalogue has an invalid format.");
      const countries = normalizeCountries(bundledCountries);
      const enrichment = await enrichCountries(countries);
      return { countries: enrichment.countries, offline: !enrichment.hasLiveData };
    } catch (error) {
      return { countries: SAMPLE_COUNTRIES, offline: true, error };
    }
  },
  async getByCode(code) {
    const { countries } = await this.getAll();
    const normalized = code.toUpperCase();
    return countries.find((country) => country.cca2 === normalized || country.cca3 === normalized);
  },
};

function normalizeCountries(countryList) {
  return countryList.map((country) => ({
    ...country,
    population: country.population || null,
    timezones: country.timezones || [],
    car: country.car || {},
    flags: country.flags || {
      svg: country.cca2 ? `https://flagcdn.com/${country.cca2.toLowerCase()}.svg` : "",
      alt: `${country.name?.common || "Country"} flag${country.flag ? ` ${country.flag}` : ""}`,
    },
  }));
}

async function enrichCountries(countries) {
  const [populationResult, timeZoneResult, drivingSideResult] = await Promise.allSettled([
    client.getJson(`${API_URLS.worldBank}?date=${POPULATION_YEAR}&format=json&per_page=1000`, {
      cacheKey: `country-population:${POPULATION_YEAR}`,
      ttl: CACHE_TTL.population,
    }),
    client.getText(API_URLS.timeZones, {
      cacheKey: "country-timezones:iana-zone1970",
      ttl: CACHE_TTL.countryMetadata,
    }),
    client.getJson(`${API_URLS.wikidata}?query=${encodeURIComponent(DRIVING_SIDE_QUERY)}&format=json`, {
      cacheKey: "country-driving-side:wikidata",
      ttl: CACHE_TTL.countryMetadata,
      headers: { Accept: "application/sparql-results+json" },
    }),
  ]);

  const populations = populationResult.status === "fulfilled"
    ? new Map((populationResult.value[1] || [])
      .filter((entry) => entry.countryiso3code && Number.isFinite(entry.value))
      .map((entry) => [entry.countryiso3code, entry.value]))
    : new Map();
  const timeZones = timeZoneResult.status === "fulfilled"
    ? parseTimeZones(timeZoneResult.value)
    : new Map();
  const drivingSides = drivingSideResult.status === "fulfilled"
    ? new Map((drivingSideResult.value.results?.bindings || [])
      .map((entry) => [entry.iso3?.value, entry.sideLabel?.value?.toLowerCase()])
      .filter(([code, side]) => code && (side === "left" || side === "right")))
    : new Map();

  const enrichedCountries = countries.map((country) => {
    const population = populations.get(country.cca3);
    const side = drivingSides.get(country.cca3);
    return {
      ...country,
      population: population ?? country.population,
      populationYear: population ? POPULATION_YEAR : country.populationYear,
      timezones: timeZones.get(country.cca2) || country.timezones,
      car: side ? { ...country.car, side } : country.car,
    };
  });

  return {
    countries: enrichedCountries,
    hasLiveData: populationResult.status === "fulfilled"
      || timeZoneResult.status === "fulfilled"
      || drivingSideResult.status === "fulfilled",
  };
}

function parseTimeZones(tabText) {
  const countryZones = new Map();
  for (const line of tabText.split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const [countryCodes, , timeZone] = line.split("\t");
    if (!countryCodes || !timeZone) continue;
    for (const countryCode of countryCodes.split(",")) {
      const zones = countryZones.get(countryCode) || [];
      zones.push(timeZone);
      countryZones.set(countryCode, zones);
    }
  }
  return countryZones;
}