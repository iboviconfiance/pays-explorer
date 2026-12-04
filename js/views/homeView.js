import { countryCard } from "../components/countryCard.js";
import { searchBar } from "../components/searchBar.js";
import { renderEmpty, renderError, renderSkeletons } from "../components/loader.js";
import { REGIONS } from "../config.js";
import { countryName } from "../utils/format.js";
import { escapeHtml, icon } from "../utils/dom.js";

export function homeView({ countries, favorites, settings, query = "", catalogSize = countries.length, offline = false, loading = false, error = "" }) {
  const regionOptions = ["", ...REGIONS].map((region) => `<option value="${region}"${region === settings.region ? " selected" : ""}>${region || "Everywhere"}</option>`).join("");
  const list = countries.slice().sort(settings.sort === "population" ? (a, b) => b.population - a.population : (a, b) => countryName(a).localeCompare(countryName(b)));
  const cards = list.map((country) => countryCard(country, favorites)).join("");
  const recent = countries.filter((country) => storageRecent().includes(country.cca3 || country.cca2));
  return `<section class="intro-band">
      <p class="eyebrow">A small window to everywhere</p>
      <h1>The world, <em>one country</em> at a time.</h1>
      <p class="intro-copy">Find the details that make a place feel real, from its everyday language to the next day the whole country celebrates.</p>
    </section>
    <section class="discovery-tools" aria-label="Find a country">
      ${searchBar(query)}
      <div class="filter-row">
        <label>Region<select data-home-region>${regionOptions}</select></label>
        <label>Order by<select data-home-sort><option value="name"${settings.sort === "name" ? " selected" : ""}>A to Z</option><option value="population"${settings.sort === "population" ? " selected" : ""}>Population</option></select></label>
        <button class="button button-random" type="button" data-random-country>${icon("globe", 18)} Surprise me</button>
      </div>
    </section>
    ${offline ? `<p class="inline-notice" role="status">The complete country directory is ready locally: ${catalogSize} countries and territories.</p>` : ""}
    ${recent.length ? `<section class="recent-strip" aria-label="Recent searches"><span>Recently explored</span>${recent.map((country) => `<a href="#country/${country.cca3 || country.cca2}">${escapeHtml(countryName(country))}</a>`).join("")}</section>` : ""}
    <section class="content-section" aria-labelledby="explore-title">
      <div class="section-heading"><div><p class="eyebrow">Your next somewhere</p><h2 id="explore-title">Explore countries <span class="result-count" data-result-count>${countries.length}</span></h2></div></div>
      ${error ? renderError(error) : loading ? renderSkeletons() : countries.length ? `<div class="country-grid">${cards}</div>` : renderEmpty("No places found", "Try another search or region.")}
    </section>`;
}

let recentCodes = [];
export function setRecentCodes(codes) { recentCodes = codes; }
function storageRecent() { return recentCodes; }