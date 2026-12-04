import { countriesApi } from "./api/countriesApi.js";
import { holidaysApi } from "./api/holidaysApi.js";
import { photosApi } from "./api/photosApi.js";
import { ratesApi } from "./api/ratesApi.js";
import { countryName, countryCurrency, formatCurrency, formatDate } from "./utils/format.js";
import { escapeHtml, showToast } from "./utils/dom.js";
import { debounce } from "./utils/debounce.js";
import { storage } from "./services/storage.js";
import { getRoute, navigate } from "./router.js";
import { homeView, setRecentCodes } from "./views/homeView.js";
import { countryView } from "./views/countryView.js";
import { favoritesView } from "./views/favoritesView.js";
import { compareView } from "./views/compareView.js";
import { renderLoading } from "./components/loader.js";

const view = document.querySelector("#view");
const nav = document.querySelector(".primary-nav");
let countries = [];
let offline = false;
let activeCountryRequest = 0;
let activeCompareRequest = 0;
let homeQuery = "";

function updateHeader(activeView) {
  document.querySelectorAll("[data-nav]").forEach((link) => {
    if (link.dataset.nav === activeView) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  document.querySelectorAll("[data-favorite-count]").forEach((element) => {
    element.textContent = storage.getFavorites().length;
  });
}

function getCountry(code) {
  return countries.find((country) => country.cca3 === code || country.cca2 === code);
}

function findUpcomingHoliday(holidays) {
  const today = new Date().toISOString().slice(0, 10);
  return holidays.filter((holiday) => holiday.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0] || null;
}

function animateView() {
  view.classList.remove("view-transition");
  void view.offsetWidth;
  view.classList.add("view-transition");
}

function renderHome() {
  const settings = storage.getSettings();
  setRecentCodes(storage.getRecent());
  const filtered = countries.filter((country) => {
    const regionMatches = !settings.region || country.region === settings.region;
    const text = [countryName(country), ...(country.capital || []), ...Object.values(country.languages || {})].join(" ").toLowerCase();
    return regionMatches && (!homeQuery || text.includes(homeQuery.toLowerCase()));
  });
  view.innerHTML = homeView({ countries: filtered, favorites: storage.getFavorites(), settings, query: homeQuery, catalogSize: countries.length, offline });
  animateView();
}

async function renderCountry(code, year = new Date().getFullYear()) {
  const requestId = ++activeCountryRequest;
  const normalized = code.toUpperCase();
  let country = getCountry(normalized);
  view.innerHTML = renderLoading("Opening country profile");
  if (!country) {
    try {
      country = await countriesApi.getByCode(normalized);
    } catch (error) {
      if (requestId !== activeCountryRequest) return;
      view.innerHTML = `<section class="page-heading"><a class="back-link" href="#home">Back to explore</a><h1>Country unavailable</h1><p>${escapeHtml(error.message)}</p></section>`;
      return;
    }
  }
  if (!country || requestId !== activeCountryRequest) return;
  const codeKey = country.cca3 || country.cca2;
  storage.addRecent(codeKey);
  const currency = countryCurrency(country);
  const profileState = { holidays: [], photos: [], rates: null, holidayError: "", upcomingHoliday: null };
  const render = () => {
    if (requestId !== activeCountryRequest) return;
    view.innerHTML = countryView(country, {
      favorites: storage.getFavorites(),
      baseCurrency: storage.getSettings().baseCurrency,
      notes: storage.getNotes(),
      holidayYear: year,
      ...profileState,
    });
    animateView();
  };
  render();
  const futureYear = Math.max(year + 1, new Date().getFullYear());
  const results = await Promise.allSettled([
    holidaysApi.getForCountry(country.cca2, year),
    holidaysApi.getForCountry(country.cca2, futureYear),
    photosApi.searchCountry(countryName(country)),
    currency.code ? ratesApi.getRates(currency.code) : Promise.resolve(null),
  ]);
  if (requestId !== activeCountryRequest) return;
  if (results[0].status === "fulfilled") profileState.holidays = results[0].value;
  else profileState.holidayError = "Holiday information is not available for this country or year.";
  profileState.upcomingHoliday = findUpcomingHoliday([
    ...(results[0].status === "fulfilled" ? results[0].value : []),
    ...(results[1].status === "fulfilled" ? results[1].value : []),
  ]);
  if (results[2].status === "fulfilled") profileState.photos = results[2].value;
  if (results[3].status === "fulfilled") profileState.rates = results[3].value;
  render();
}

function nextHoliday(holidays) {
  const upcoming = findUpcomingHoliday(holidays || []);
  return upcoming ? `${formatDate(upcoming.date, { day: "numeric", month: "short", year: "numeric" })} · ${upcoming.localName || upcoming.name}` : "No upcoming date";
}

async function renderCompare(selected = []) {
  const requestId = ++activeCompareRequest;
  const favorites = storage.getFavorites();
  const saved = countries.filter((country) => favorites.includes(country.cca3 || country.cca2));
  view.innerHTML = compareView(countries, favorites, selected);
  animateView();
  if (saved.length < 2) return;
  const first = saved.find((country) => (country.cca3 || country.cca2) === selected[0]) || saved[0];
  const second = saved.find((country) => (country.cca3 || country.cca2) === selected[1]) || saved.find((country) => country !== first);
  const currentYear = new Date().getFullYear();
  const results = await Promise.allSettled([
    ratesApi.getRates("XAF"),
    holidaysApi.getForCountry(first.cca2, currentYear),
    holidaysApi.getForCountry(first.cca2, currentYear + 1),
    holidaysApi.getForCountry(second.cca2, currentYear),
    holidaysApi.getForCountry(second.cca2, currentYear + 1),
  ]);
  if (requestId !== activeCompareRequest) return;
  const details = {
    rates: results[0].status === "fulfilled" ? results[0].value : null,
    holidays: {
      [first.cca2]: nextHoliday([
        ...(results[1].status === "fulfilled" ? results[1].value : []),
        ...(results[2].status === "fulfilled" ? results[2].value : []),
      ]),
      [second.cca2]: nextHoliday([
        ...(results[3].status === "fulfilled" ? results[3].value : []),
        ...(results[4].status === "fulfilled" ? results[4].value : []),
      ]),
    },
  };
  view.innerHTML = compareView(countries, favorites, [first.cca3 || first.cca2, second.cca3 || second.cca2], details);
  animateView();
}

function renderCurrent() {
  const { view: route, params } = getRoute();
  updateHeader(route);
  if (nav) nav.classList.remove("is-open");
  if (route === "country" && params[0]) return renderCountry(params[0]);
  if (route === "favorites") {
    view.innerHTML = favoritesView(countries, storage.getFavorites(), storage.getNotes());
    animateView();
    return;
  }
  if (route === "compare") return renderCompare(params);
  renderHome();
}

function updateSuggestions(query) {
  const input = document.querySelector("[data-search-input]");
  const list = document.querySelector("#search-suggestions");
  if (!input || !list) return;
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    list.hidden = true;
    input.setAttribute("aria-expanded", "false");
    return;
  }
  const matches = countries.filter((country) => {
    const searchable = [countryName(country), ...(country.capital || []), ...Object.values(country.languages || {})].join(" ").toLowerCase();
    return searchable.includes(normalized);
  }).slice(0, 7);
  list.innerHTML = matches.map((country) => `<li role="option"><button type="button" data-suggestion="${country.cca3 || country.cca2}"><span>${escapeHtml(countryName(country))}</span><small>${escapeHtml(country.region || "Country")}</small></button></li>`).join("");
  list.hidden = !matches.length;
  input.setAttribute("aria-expanded", String(matches.length > 0));
}

const debouncedSuggestions = debounce(updateSuggestions, 180);

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  const suggestion = target.closest("[data-suggestion]");
  if (suggestion) {
    navigate(`country/${suggestion.dataset.suggestion}`);
    return;
  }
  const favorite = target.closest("[data-favorite]");
  if (favorite) {
    const saved = storage.toggleFavorite(favorite.dataset.favorite);
    updateHeader(getRoute().view);
    showToast(saved.includes(favorite.dataset.favorite) ? "Added to your favorites" : "Removed from your favorites");
    renderCurrent();
    return;
  }
  const random = target.closest("[data-random-country]");
  if (random && countries.length) {
    const country = countries[Math.floor(Math.random() * countries.length)];
    navigate(`country/${country.cca3 || country.cca2}`);
    return;
  }
  if (target.closest("[data-menu-toggle]")) {
    const button = target.closest("[data-menu-toggle]");
    const isOpen = nav.classList.toggle("is-open");
    button.setAttribute("aria-expanded", String(isOpen));
    return;
  }
  if (target.closest("[data-swap-currencies]")) {
    const from = document.querySelector("[data-convert-from]");
    const to = document.querySelector("[data-convert-to]");
    [from.value, to.value] = [to.value, from.value];
    return;
  }
  const lightboxButton = target.closest("[data-lightbox]");
  if (lightboxButton) {
    const photo = document.querySelectorAll("[data-lightbox]")[Number(lightboxButton.dataset.lightbox)];
    const dialog = document.querySelector("[data-lightbox-dialog]");
    const image = photo?.querySelector("img");
    if (dialog && image) {
      dialog.querySelector("[data-lightbox-image]").src = image.src;
      dialog.querySelector("[data-lightbox-image]").alt = image.alt;
      dialog.querySelector("[data-lightbox-credit]").textContent = photo.parentElement.querySelector(".photo-credit")?.textContent || "";
      dialog.showModal();
    }
    return;
  }
  if (target.closest("[data-lightbox-close]")) document.querySelector("[data-lightbox-dialog]")?.close();
});

document.addEventListener("input", (event) => {
  const target = event.target;
  if (target.matches("[data-search-input]")) {
    homeQuery = target.value;
    debouncedSuggestions(homeQuery);
  }
  if (target.matches("[data-trip-note]")) {
    const notes = storage.getNotes();
    notes[target.dataset.tripNote] = target.value;
    storage.setNotes(notes);
  }
});

document.addEventListener("change", (event) => {
  const target = event.target;
  if (target.matches("[data-home-region]")) {
    const settings = storage.getSettings();
    storage.setSettings({ ...settings, region: target.value });
    renderHome();
  }
  if (target.matches("[data-home-sort]")) {
    const settings = storage.getSettings();
    storage.setSettings({ ...settings, sort: target.value });
    renderHome();
  }
  if (target.matches("[data-holiday-year]")) {
    const { params } = getRoute();
    renderCountry(params[0], Number(target.value));
  }
  if (target.matches("[data-convert-to]")) {
    const settings = storage.getSettings();
    storage.setSettings({ ...settings, baseCurrency: target.value });
  }
});

document.addEventListener("submit", async (event) => {
  const form = event.target;
  if (form.matches("[data-search-form]")) {
    event.preventDefault();
    const query = form.querySelector("[data-search-input]").value.trim().toLowerCase();
    if (!query) {
      showToast("Enter a country, capital, or language to search.");
      return;
    }
    const match = countries.find((country) => countryName(country).toLowerCase() === query) || countries.find((country) => countryName(country).toLowerCase().includes(query));
    if (match) navigate(`country/${match.cca3 || match.cca2}`);
    else showToast("No matching country found. Try a different name.");
  }
  if (form.matches("[data-compare-form]")) {
    event.preventDefault();
    const data = new FormData(form);
    const first = data.get("first");
    let second = data.get("second");
    if (first === second) second = storage.getFavorites().find((code) => code !== first);
    if (second) navigate(`compare/${first}/${second}`);
  }
  if (form.matches("[data-converter]")) {
    event.preventDefault();
    const amount = Number(form.querySelector("[data-convert-amount]").value);
    const from = form.querySelector("[data-convert-from]").value;
    const to = form.querySelector("[data-convert-to]").value;
    const result = form.parentElement.querySelector("[data-conversion-result]");
    if (!Number.isFinite(amount) || amount < 0) {
      showToast("Enter a valid amount to convert.");
      return;
    }
    result.innerHTML = renderLoading("Checking live rate");
    try {
      const rates = await ratesApi.getRates(from);
      if (!rates[to]) throw new Error("This currency pair is not available.");
      result.innerHTML = `<strong>${escapeHtml(formatCurrency(amount * rates[to], to))}</strong><span>1 ${escapeHtml(from)} = ${escapeHtml(formatCurrency(rates[to], to))}</span>`;
    } catch (error) {
      result.innerHTML = `<p class="inline-notice" role="alert">${escapeHtml(error.message)} Try again when online.</p>`;
    }
  }
});

window.addEventListener("hashchange", renderCurrent);

async function start() {
  view.innerHTML = homeView({ countries: [], favorites: storage.getFavorites(), settings: storage.getSettings(), loading: true });
  animateView();
  const result = await countriesApi.getAll();
  countries = result.countries;
  offline = result.offline;
  renderCurrent();
}

start();