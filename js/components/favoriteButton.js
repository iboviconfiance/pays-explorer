import { icon } from "../utils/dom.js";

export function favoriteButton(code, isFavorite) {
  const label = isFavorite ? "Remove from favorites" : "Add to favorites";
  return `<button class="favorite-button${isFavorite ? " is-favorite" : ""}" type="button" data-favorite="${code}" aria-label="${label}" aria-pressed="${isFavorite}">${icon("heart", 19)}</button>`;
}