# PaysExplorer

PaysExplorer is a mobile-first country atlas built with HTML, CSS, and vanilla JavaScript ES modules for WDD 330. It brings country facts, exchange rates, public holidays, photos, and personal trip notes into one place.

## Run locally

```bash
npm install
npm run serve
```

Open `http://localhost:4173`. The server is a small Node.js development helper; the deployed application remains static. Run `npm run lint` to check the JavaScript modules.

## Project milestones

- **Week 05 - Foundation and core data:** responsive shell, bundled world country directory, debounced search suggestions, region and sort controls, country facts, favorites, local storage, and expiring response cache.
- **Week 06 - Features and second API:** currency conversion, base-currency setting, Nager.Date holidays and year selector, optional Unsplash gallery/lightbox, trip notes, country comparison, and independent loading/error states.
- **Week 07 - Polish and delivery:** reduced-motion-aware transitions, keyboard and screen-reader support, mobile layouts, ESLint, attribution, and deployment notes.

## Module map

The source follows the proposal's naming scheme: `js/main.js` initializes the app; `router.js` handles hash navigation; `api/` contains the shared client and one module per service; `services/` owns browser storage and cache; `views/` assembles screens; `components/` contains reusable interface pieces; and `utils/` contains formatting, DOM, and debounce helpers. `css/` separates base, layout, components, and animations.

## Data services

- The bundled `js/data/countries.json` directory supplies 250 country and territory entries from the public `mledoze/countries` dataset. REST Countries v3.1 has been deprecated; the replacement v5 requires an API key and an origin allowlist, so the app does not depend on it to browse the world directory. The bundled source does not include every dynamic field, so missing values are labeled rather than guessed.
- ExchangeRate-API supplies indicative currency rates; XAF is the default base currency and can be changed in the converter.
- Nager.Date supplies public holidays.
- Unsplash is an optional photo enrichment. The application still works without it, using country flags in the profile instead.

To enable Unsplash, set `UNSPLASH_ACCESS_KEY` in the existing `js/config.local.js` file. This file is ignored by Git. A browser-only application cannot truly keep a key secret; use restricted permissions and modest request volume, or proxy requests through a server for production.

The country directory contains 250 entries and is loaded locally, so the full catalog is available without a country API request. The 12-country sample remains only as a last-resort fallback if the bundled JSON cannot load. Holiday data and rates are cached in local storage (`pe_cache`); personal data uses the `pe_favorites`, `pe_notes`, `pe_recent`, and `pe_settings` keys and stays in this browser.

## Attributions

Country directory: [mledoze/countries](https://github.com/mledoze/countries), with REST Countries API history at [restcountries.com](https://restcountries.com/). Exchange rates: [ExchangeRate-API](https://www.exchangerate-api.com/). Public holidays: [Nager.Date](https://date.nager.at/). Country flags: [FlagCDN](https://flagcdn.com/). If Unsplash is enabled, each photo links to the photographer and image source in the gallery.

## Deployment

The site is static and can be published with GitHub Pages or another static host. Publish the project root and confirm the host serves `index.html`; no build step is required. Do not commit `js/config.local.js` or a production API key.