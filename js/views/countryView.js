import { converter } from "../components/converter.js";
import { gallery } from "../components/gallery.js";
import { holidayList } from "../components/holidayList.js";
import { favoriteButton } from "../components/favoriteButton.js";
import { countryCapital, countryCurrency, countryLanguages, countryName, formatNumber } from "../utils/format.js";
import { escapeHtml, icon } from "../utils/dom.js";

export function countryView(country, { favorites, baseCurrency, notes, holidays = [], holidayYear, holidayError = "", upcomingHoliday = null, photos = [], rates = null } = {}) {
  const name = countryName(country);
  const currency = countryCurrency(country);
  const callingCode = `${country.idd?.root || ""}${country.idd?.suffixes?.[0] || ""}` || "Not listed";
  const drivingSide = country.car?.side || "Not listed";
  const flag = country.flags?.svg || country.flags?.png || "";
  const code = country.cca3 || country.cca2;
  const languages = countryLanguages(country);
  const facts = [
    ["Official name", country.name?.official || name],
    ["Capital", countryCapital(country)],
    ["Region", country.subregion ? `${country.region} · ${country.subregion}` : country.region || "Not listed"],
    [`Population${country.populationYear ? ` (${country.populationYear})` : ""}`, country.population ? formatNumber(country.population) : "Not listed"],
    ["Area", country.area ? `${formatNumber(country.area)} km²` : "Not listed"],
    ["Languages", languages],
    ["Currency", currency.code ? `${currency.name} (${currency.code})` : currency.name],
    ["Time zones", (country.timezones || []).join(", ") || "Not listed"],
    ["Calling code", callingCode],
    ["Driving side", drivingSide],
  ];
  return `<a class="back-link" href="#home">${icon("arrow", 16)} Back to explore</a>
    <header class="country-hero">
      <div class="country-hero-flag"><img src="${escapeHtml(flag)}" alt="Flag of ${escapeHtml(name)}"></div>
      <div class="country-hero-copy"><p class="eyebrow">${escapeHtml(country.region || "Country profile")}</p><h1>${escapeHtml(name)}</h1><p>${icon("pin", 17)} ${escapeHtml(countryCapital(country))}</p><span class="official-name">${escapeHtml(country.name?.official || name)}</span></div>
      ${favoriteButton(code, favorites.includes(code))}
    </header>
    <nav class="profile-jump" aria-label="Country profile sections"><a href="#facts">Facts</a><a href="#money">Money</a><a href="#days">Holidays</a><a href="#photos">Photos</a></nav>
    <div class="profile-layout">
      <section id="facts" class="panel facts-panel" aria-labelledby="facts-title"><div class="panel-heading"><div><p class="eyebrow">At a glance</p><h2 id="facts-title">Country facts</h2></div></div><dl class="facts-grid">${facts.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl></section>
      <div id="money">${converter(currency.code, baseCurrency, rates)}</div>
    </div>
    <div class="profile-layout lower-profile">
      <div id="days">${holidayList(holidays, holidayYear, holidayError, upcomingHoliday)}</div>
      <section class="panel notes-panel"><div class="panel-heading"><div><p class="eyebrow">Keep your plans close</p><h2>Trip notes</h2></div></div><label for="trip-note">A reminder for ${escapeHtml(name)}</label><textarea id="trip-note" rows="4" maxlength="1200" placeholder="Visa check, train route, a place to try…" data-trip-note="${escapeHtml(code)}">${escapeHtml(notes[code] || "")}</textarea><p class="data-note">Saved only in this browser.</p></section>
    </div>
    <div id="photos">${gallery(photos, name, flag)}</div>`;
}