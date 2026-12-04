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

- The bundled `js/data/countries.json` directory supplies 250 country and territory entries from the public `mledoze/countries` dataset. REST Countries v3.1 has been deprecated; its replacement v5 requires an API key and an origin allowlist, so the app does not depend on it for the directory.
- Population is refreshed from the World Bank API (2025 indicator values), time zones from the IANA tz database, and driving side from Wikidata. These public endpoints need no API key; their responses are cached locally, and the bundled catalogue remains the fallback if a request fails.
- ExchangeRate-API supplies indicative currency rates; XAF is the default base currency and can be changed in the converter.
- Nager.Date supplies public holidays.
- Unsplash is the preferred country photo source when `UNSPLASH_ACCESS_KEY` is set in `js/config.js`; Wikimedia Commons is the automatic no-key fallback when the key is empty, the request fails, or Unsplash rate-limits the app. Images load lazily and each photo includes source and license/attribution links.

Unsplash setup: create an Unsplash API application, then put its Access Key in `UNSPLASH_ACCESS_KEY` in `js/config.js`. **This is a public client-side key:** anyone can see it in the deployed JavaScript. Use only a key whose Unsplash terms allow public browser usage, enable allowed-domain restrictions if available, monitor its quota, and never put a secret key here. For a private key, the app would need a server-side proxy; GitHub Pages alone cannot hide it.

The country directory contains 250 entries and is loaded locally, so the full catalog is available without a country API request. The 12-country sample remains only as a last-resort fallback if the bundled JSON cannot load. Holiday data and rates are cached in local storage (`pe_cache`); personal data uses the `pe_favorites`, `pe_notes`, `pe_recent`, and `pe_settings` keys and stays in this browser.

## Attributions

Country directory: [mledoze/countries](https://github.com/mledoze/countries). Population: [World Bank Open Data](https://data.worldbank.org/indicator/SP.POP.TOTL). Time zones: [IANA Time Zone Database](https://www.iana.org/time-zones). Driving side: [Wikidata](https://www.wikidata.org/). Exchange rates: [ExchangeRate-API](https://www.exchangerate-api.com/). Public holidays: [Nager.Date](https://date.nager.at/). Country flags: [FlagCDN](https://flagcdn.com/). Country photos: [Unsplash](https://unsplash.com/) when configured, otherwise [Wikimedia Commons](https://commons.wikimedia.org/).

## Deployment

The site is static and can be published with GitHub Pages or another static host. Publish the project root and confirm the host serves `index.html`; no build step is required. The photo gallery works without a key through Wikimedia Commons.