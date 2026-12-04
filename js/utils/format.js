export function formatNumber(value) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(value || 0);
}

export function formatCompactNumber(value) {
  return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(value || 0);
}

export function formatCurrency(value, currency) {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(value);
  } catch {
    return `${Number(value || 0).toFixed(2)} ${currency || ""}`.trim();
  }
}

export function formatDate(value, options = { day: "numeric", month: "short" }) {
  return new Intl.DateTimeFormat(undefined, options).format(new Date(`${value}T00:00:00`));
}

export function countryCurrency(country) {
  const [code, data] = Object.entries(country.currencies || {})[0] || [];
  return code ? { code, name: data.name || code, symbol: data.symbol || code } : { code: "", name: "Not listed", symbol: "" };
}

export function countryLanguages(country) {
  return Object.values(country.languages || {}).join(", ") || "Not listed";
}

export function countryCapital(country) {
  return country.capital?.join(", ") || "No capital listed";
}

export function countryName(country) {
  return country.name?.common || country.name?.official || "Unknown country";
}