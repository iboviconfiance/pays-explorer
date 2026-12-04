import { countryCard } from "../components/countryCard.js";
import { renderEmpty } from "../components/loader.js";
import { countryName } from "../utils/format.js";
import { escapeHtml } from "../utils/dom.js";

export function favoritesView(countries, favorites, notes) {
  const saved = countries.filter((country) => favorites.includes(country.cca3 || country.cca2));
  if (!saved.length) return `<section class="page-heading"><p class="eyebrow">Your own little atlas</p><h1>Saved places</h1></section>${renderEmpty("No favorites yet", "Save a country with the heart button and it will be waiting here.", '<a class="button" href="#home">Explore countries</a>')}`;
  const codes = saved.map((country) => country.cca3 || country.cca2);
  return `<section class="page-heading"><p class="eyebrow">Your own little atlas</p><h1>Saved places <span class="result-count">${saved.length}</span></h1><p>Keep a few destinations close while you plan.</p></section>
    <form class="compare-pick-form" data-compare-form><label>First place<select name="first" required>${saved.map((country) => `<option value="${country.cca3 || country.cca2}">${escapeHtml(countryName(country))}</option>`).join("")}</select></label><span aria-hidden="true">&</span><label>Second place<select name="second" required>${saved.map((country, index) => `<option value="${country.cca3 || country.cca2}"${index === 1 ? " selected" : ""}>${escapeHtml(countryName(country))}</option>`).join("")}</select></label><button class="button" type="submit"${codes.length < 2 ? " disabled" : ""}>Compare places</button></form>
    <div class="favorites-grid">${saved.map((country) => {
      const code = country.cca3 || country.cca2;
      return `<div class="favorite-entry">${countryCard(country, favorites)}<label class="note-label" for="note-${code}">Trip note</label><textarea id="note-${code}" rows="2" maxlength="1200" placeholder="Add a reminder…" data-trip-note="${code}">${escapeHtml(notes[code] || "")}</textarea></div>`;
    }).join("")}</div>`;
}