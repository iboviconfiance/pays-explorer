import { escapeHtml, icon } from "../utils/dom.js";

export function searchBar(query = "") {
  return `<form class="search-form" role="search" data-search-form>
    <label class="sr-only" for="country-search">Search countries</label>
    <span class="search-icon">${icon("search", 21)}</span>
    <input id="country-search" name="q" type="search" value="${escapeHtml(query)}" placeholder="Try a country, capital, or language…" autocomplete="off" aria-autocomplete="list" aria-controls="search-suggestions" aria-expanded="false" data-search-input>
    <button class="button search-submit" type="submit">Explore</button>
    <ul class="search-suggestions" id="search-suggestions" role="listbox" hidden></ul>
  </form>`;
}