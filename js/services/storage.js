import { DEFAULT_BASE_CURRENCY } from "../config.js";

function read(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const storage = {
  getFavorites: () => read("pe_favorites", []),
  setFavorites: (value) => write("pe_favorites", value),
  getNotes: () => read("pe_notes", {}),
  setNotes: (value) => write("pe_notes", value),
  getRecent: () => read("pe_recent", []),
  getSettings: () => ({ baseCurrency: DEFAULT_BASE_CURRENCY, region: "", sort: "name", ...read("pe_settings", {}) }),
  setSettings: (value) => write("pe_settings", value),
  addRecent(code) {
    const recent = [code, ...this.getRecent().filter((item) => item !== code)].slice(0, 6);
    write("pe_recent", recent);
  },
  toggleFavorite(code) {
    const favorites = this.getFavorites();
    const next = favorites.includes(code) ? favorites.filter((item) => item !== code) : [...favorites, code];
    write("pe_favorites", next);
    return next;
  },
};