import { countryCapital, countryCurrency, countryLanguages, countryName, formatCompactNumber } from "../utils/format.js";
import { escapeHtml, icon } from "../utils/dom.js";
import { renderEmpty } from "../components/loader.js";

export function compareView(countries, favorites, selected = [], details = {}) {
  const saved = countries.filter((country) => favorites.includes(country.cca3 || country.cca2));
  if (saved.length < 2) return `<section class="page-heading"><p class="eyebrow">A clearer way to choose</p><h1>Compare places</h1></section>${renderEmpty("Save two countries first", "Add at least two countries to your favorites to compare their facts and travel details.", '<a class="button" href="#home">Explore countries</a>')}`;
  const first = saved.find((country) => (country.cca3 || country.cca2) === selected[0]) || saved[0];
  const second = saved.find((country) => (country.cca3 || country.cca2) === selected[1]) || saved.find((country) => country !== first) || saved[1];
  const select = (name, selectedCode, label) => `<label>${label}<select name="${name}">${saved.map((country) => { const code = country.cca3 || country.cca2; return `<option value="${code}"${code === selectedCode ? " selected" : ""}>${escapeHtml(countryName(country))}</option>`; }).join("")}</select></label>`;
  const rows = [
    ["Capital", countryCapital(first), countryCapital(second)],
    ["Region", first.region || "Not listed", second.region || "Not listed"],
    ["Population", first.population ? formatCompactNumber(first.population) : "Not listed", second.population ? formatCompactNumber(second.population) : "Not listed"],
    ["Languages", countryLanguages(first), countryLanguages(second)],
    ["Currency", countryCurrency(first).code || "Not listed", countryCurrency(second).code || "Not listed"],
    ["1 XAF in local currency", details.rates?.[countryCurrency(first).code] ? details.rates[countryCurrency(first).code].toFixed(4) : "Rate unavailable", details.rates?.[countryCurrency(second).code] ? details.rates[countryCurrency(second).code].toFixed(4) : "Rate unavailable"],
    ["Next public holiday", details.holidays?.[first.cca2] || "Not loaded", details.holidays?.[second.cca2] || "Not loaded"],
  ];
  return `<section class="page-heading"><p class="eyebrow">A clearer way to choose</p><h1>Compare places</h1><p>Two destinations, side by side.</p></section>
    <form class="compare-pick-form compare-page-form" data-compare-form>${select("first", first.cca3 || first.cca2, "First place")}<span class="versus">vs</span>${select("second", second.cca3 || second.cca2, "Second place")}<button class="button" type="submit">Update comparison ${icon("arrow", 17)}</button></form>
    <div class="comparison-table-wrap" tabindex="0" role="region" aria-label="Country comparison"><table class="comparison-table"><thead><tr><th scope="col">At a glance</th><th scope="col"><span class="compare-flag">${first.flags?.svg ? `<img src="${escapeHtml(first.flags.svg)}" alt="">` : ""}</span>${escapeHtml(countryName(first))}</th><th scope="col"><span class="compare-flag">${second.flags?.svg ? `<img src="${escapeHtml(second.flags.svg)}" alt="">` : ""}</span>${escapeHtml(countryName(second))}</th></tr></thead><tbody>${rows.map(([label, a, b]) => `<tr><th scope="row">${escapeHtml(label)}</th><td>${escapeHtml(a)}</td><td>${escapeHtml(b)}</td></tr>`).join("")}</tbody></table></div>
    <p class="data-note">Exchange rates are indicative. Holiday dates are supplied by Nager.Date.</p>`;
}