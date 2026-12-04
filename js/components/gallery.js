import { escapeHtml, icon } from "../utils/dom.js";

export function gallery(photos = [], countryName = "this country") {
  if (!photos.length) {
    return `<section class="panel gallery-panel" aria-labelledby="gallery-title"><div class="panel-heading"><div><p class="eyebrow">A sense of place</p><h2 id="gallery-title">Photo journal</h2></div>${icon("pin", 22)}</div><div class="gallery-empty"><span>${icon("globe", 28)}</span><p>No Commons photos are available for ${escapeHtml(countryName)} right now. The country flag is still a good place to start.</p></div></section>`;
  }
  const [hero, ...remaining] = photos;
  return `<section class="panel gallery-panel" aria-labelledby="gallery-title"><div class="panel-heading"><div><p class="eyebrow">A sense of place</p><h2 id="gallery-title">Photo journal</h2></div></div>
    <div class="photo-grid">${[hero, ...remaining].map((photo, index) => `<figure class="photo-tile${index === 0 ? " photo-feature" : ""}"><button class="photo-open" type="button" data-lightbox="${index}" aria-label="View photo: ${escapeHtml(photo.description)}"><img src="${escapeHtml(photo.image)}" alt="${escapeHtml(photo.description || `${countryName} landscape`)}" loading="lazy"></button><figcaption class="photo-credit">Photo by <a href="${escapeHtml(photo.photographerUrl)}" target="_blank" rel="noreferrer">${escapeHtml(photo.photographer)}</a> · <a href="${escapeHtml(photo.licenseUrl)}" target="_blank" rel="noreferrer">${escapeHtml(photo.license)}</a> · <a href="${escapeHtml(photo.photoUrl)}" target="_blank" rel="noreferrer">Source</a></figcaption></figure>`).join("")}</div>
    <p class="data-note">Images and license details from <a href="https://commons.wikimedia.org/" target="_blank" rel="noreferrer">Wikimedia Commons</a>.</p>
    <dialog class="lightbox" data-lightbox-dialog aria-label="Photo viewer"><button class="icon-button lightbox-close" type="button" data-lightbox-close aria-label="Close photo viewer">${icon("close")}</button><img data-lightbox-image alt=""><p data-lightbox-credit></p></dialog>
  </section>`;
}