import L from "leaflet";

// Marker shapes only. Their colors come from Journal.css.

const BEAN_SIZE = { resting: 16, active: 24 };

export function shopIcon(isActive) {
  const size = isActive ? BEAN_SIZE.active : BEAN_SIZE.resting;
  return L.divIcon({
    className: isActive ? "bean-marker bean-marker--active" : "bean-marker",
    html: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">
      <ellipse class="bean-marker__body" cx="12" cy="12" rx="8" ry="10" />
      <path class="bean-marker__crease" d="M12 4 C10 8, 10 16, 12 20" />
    </svg>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

const START_SIZE = 32;

export const startIcon = L.divIcon({
  className: "start-marker",
  html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
    <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </svg>`,
  iconSize: [START_SIZE, START_SIZE],
  iconAnchor: [START_SIZE / 2, START_SIZE / 2],
});
