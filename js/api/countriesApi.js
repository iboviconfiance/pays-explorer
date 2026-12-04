import { SAMPLE_COUNTRIES } from "../data/sampleCountries.js";

export const countriesApi = {
  async getAll() {
    try {
      const response = await fetch(new URL("../data/countries.json", import.meta.url));
      if (!response.ok) throw new Error("The bundled country catalogue could not be loaded.");
      const bundledCountries = await response.json();
      if (!Array.isArray(bundledCountries)) throw new Error("The bundled country catalogue has an invalid format.");
      return { countries: normalizeCountries(bundledCountries), offline: true };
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