export function renderLoading(label = "Loading") {
  return `<div class="loading-panel" role="status" aria-label="${label}"><span class="spinner" aria-hidden="true"></span><span>${label}…</span></div>`;
}

export function renderEmpty(title, message, action = "") {
  return `<div class="empty-state"><span class="empty-mark" aria-hidden="true">◎</span><h3>${title}</h3><p>${message}</p>${action}</div>`;
}

export function renderError(message, retry = "") {
  return `<div class="error-state" role="alert"><strong>That information is taking a detour.</strong><p>${message}</p>${retry}</div>`;
}

export function renderSkeletons(count = 8) {
  return `<div class="country-grid">${Array.from({ length: count }, () => '<div class="country-card skeleton-card" aria-hidden="true"><div class="skeleton skeleton-flag"></div><div class="skeleton skeleton-line"></div><div class="skeleton skeleton-line short"></div></div>').join("")}</div>`;
}