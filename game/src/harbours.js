// harbours.js — the six ports of the charted sea.
//
// Positions are sea coordinates on the 1280x800 stage. Blacktide sits
// under the chart inset on the sailing shots, so it is drawn on the
// chart itself rather than on the open sea; the other five are islands.

export const HARBOURS = [
  { key: 'copperlaw', name: 'COPPERLAW REACH', short: 'COPPERLAW', x: 130, y: 620, sea: true },
  { key: 'gullrest', name: 'GULLREST', short: 'GULLREST', x: 640, y: 150, sea: true },
  { key: 'saltpire', name: 'SALTPIRE', short: 'SALTPIRE', x: 1070, y: 240, sea: true },
  { key: 'marrow', name: 'MARROW CAY', short: 'MARROW', x: 110, y: 240, sea: true },
  { key: 'wreckbell', name: 'WRECKBELL SOUND', short: 'WRECKBELL', x: 640, y: 660, sea: true },
  { key: 'blacktide', name: 'BLACKTIDE', short: 'BLACKTIDE', x: 1080, y: 660, sea: false },
];

export function harbour(key) {
  return HARBOURS.find((port) => port.key === key);
}

// The route the voyage actually sails: Copperlaw -> Gullrest -> Saltpire.
export const SAILED_ROUTE = ['copperlaw', 'gullrest', 'saltpire'];

export function routePoints() {
  return SAILED_ROUTE.map((key) => harbour(key));
}

export function seaHarbours() {
  return HARBOURS.filter((port) => port.sea);
}
