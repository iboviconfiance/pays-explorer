export function getRoute() {
  const parts = decodeURIComponent(window.location.hash.slice(1) || "home").split("/");
  return { view: parts[0] || "home", params: parts.slice(1) };
}

export function navigate(path) {
  window.location.hash = path.startsWith("#") ? path.slice(1) : path;
}