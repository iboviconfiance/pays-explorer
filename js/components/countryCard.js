import { favoriteButton } from "./favoriteButton.js";
import { countryName, formatCompactNumber } from "../utils/format.js";
import { escapeHtml, icon } from "../utils/dom.js";

export function countryCard(country, favorites = []) {
  const name = countryName(country);
  const code = country.cca3 || country.cca2;
  const flag = country.flags?.svg || country.flags?.png || "";
  return `<article class="country-card">
    <a class="country-card-link" href="#country/${encodeURIComponent(code)}" aria-label="Explore ${escapeHtml(name)}">
      <div class="card-flag-wrap"><img class="card-flag" src="${escapeHtml(flag)}" alt="Flag of ${escapeHtml(name)}" loading="lazy"><span class="flag-region">${escapeHtml(country.region || "World")}</span></div>
      <div class="country-card-body"><div class="country-card-title"><h3>${escapeHtml(name)}</h3><span>${icon("arrow", 16)}</span></div><p>${escapeHtml(country.capital?.[0] || "Capital not listed")}</p><small>${country.population ? `${formatCompactNumber(country.population)} people` : "Population not listed"}</small></div>
    </a>
    ${favoriteButton(code, favorites.includes(code))}
  </article>`;
}