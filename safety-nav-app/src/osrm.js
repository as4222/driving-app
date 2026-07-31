// Client for a self-hosted Project-OSRM/osrm-backend instance (see /osrm in
// the repo root). Real route geometry, distance, duration, and turn-by-turn
// steps come from here — this app has no accident/collision data source, so
// "safety" scores below are an explicit placeholder heuristic, not live data
// (same disclosure the UI already shows on the Home screen).

// Proxied through Vite's dev/preview server (see vite.config.js) so the
// browser makes a same-origin request — sidesteps depending on whether the
// local osrm-routed instance sends CORS headers.
const OSRM_BASE_URL = '/osrm';

export class OsrmUnavailableError extends Error {}

export async function fetchRouteAlternatives(origin, destination) {
  const coords = `${origin.lng},${origin.lat};${destination.lng},${destination.lat}`;
  const url = `${OSRM_BASE_URL}/route/v1/driving/${coords}?alternatives=true&geometries=geojson&overview=full&steps=true`;

  let res;
  try {
    res = await fetch(url);
  } catch (err) {
    throw new OsrmUnavailableError('Could not reach the local OSRM server on localhost:5000. Is it running? (cd osrm && docker compose up -d)');
  }
  if (!res.ok) {
    throw new OsrmUnavailableError(`OSRM returned HTTP ${res.status}`);
  }
  const data = await res.json();
  if (data.code !== 'Ok' || !data.routes?.length) {
    throw new OsrmUnavailableError(data.message || 'OSRM found no route between these points.');
  }
  return data.routes;
}

// OSRM can return 1-3+ alternatives depending on the trip. Map them onto the
// app's Safest/Balanced/Fastest concept: fastest = shortest duration,
// safest = the alternative with the biggest detour (a proxy for avoiding
// highways/major arterials), balanced = whatever's left.
export function classifyRoutes(rawRoutes) {
  const byDuration = [...rawRoutes].sort((a, b) => a.duration - b.duration);
  const fastest = byDuration[0];
  const rest = byDuration.slice(1);
  const safest = rest.length ? rest.reduce((a, b) => (a.distance >= b.distance ? a : b)) : fastest;
  const balanced = rest.find((r) => r !== safest) || (rest.length ? rest[0] : fastest);

  return {
    safest: toRouteView(safest, 'safest', 'Safest Route', '#16A34A', rawRoutes),
    balanced: toRouteView(balanced, 'balanced', 'Balanced Route', '#1477E6', rawRoutes),
    fastest: toRouteView(fastest, 'fastest', 'Fastest Route', '#F2994A', rawRoutes),
  };
}

function toRouteView(route, id, name, color, allRoutes) {
  return {
    id, name, color, scoreColor: color,
    time: Math.round(route.duration / 60),
    distance: Number((route.distance / 1609.34).toFixed(1)), // meters -> miles
    score: placeholderSafetyScore(route, allRoutes),
    note: routeNote(route),
    coordinates: route.geometry.coordinates, // [lng, lat][]
    steps: (route.legs?.[0]?.steps || []).map((s) => ({
      distance: s.distance,
      duration: s.duration,
      text: instructionText(s),
    })),
    totalDistance: route.distance,
    totalDuration: route.duration,
  };
}

function placeholderSafetyScore(route, allRoutes) {
  const durations = allRoutes.map((r) => r.duration);
  const min = Math.min(...durations);
  const max = Math.max(...durations);
  if (max === min) return 75;
  const t = (route.duration - min) / (max - min); // 0 = fastest, 1 = slowest/most-detoured
  return Math.round(50 + t * 45);
}

function routeNote(route) {
  const steps = route.legs?.[0]?.steps || [];
  const roadNames = [...new Set(steps.map((s) => s.name).filter(Boolean))];
  const highways = roadNames.filter((n) => /\b(fwy|freeway|hwy|highway|\d{2,3}\b)/i.test(n));
  if (highways.length) return `Via ${highways[0]}`;
  if (roadNames.length) return `Via ${roadNames.slice(0, 2).join(', ')}`;
  return `${(route.distance / 1609.34).toFixed(1)} mi route`;
}

const MODIFIER_TEXT = {
  'sharp left': 'a sharp left', left: 'left', 'slight left': 'a slight left',
  straight: 'straight', 'slight right': 'a slight right', right: 'right', 'sharp right': 'a sharp right',
  uturn: 'a U-turn',
};

function instructionText(step) {
  const { maneuver, name } = step;
  const modifier = MODIFIER_TEXT[maneuver?.modifier] || maneuver?.modifier || '';
  const onRoad = name ? ` onto ${name}` : '';
  const viaRoad = name ? ` on ${name}` : '';

  switch (maneuver?.type) {
    case 'depart': return `Head out${viaRoad}`.trim();
    case 'arrive': return "You've arrived at your destination";
    case 'turn': return `Turn ${modifier}${onRoad}`.trim();
    case 'new name': return `Continue${viaRoad}`.trim();
    case 'merge': return `Merge${onRoad}`.trim();
    case 'on ramp': return `Take the on-ramp${onRoad}`.trim();
    case 'off ramp': return `Take the exit${onRoad}`.trim();
    case 'fork': return `Keep ${modifier}${onRoad}`.trim();
    case 'end of road': return `Turn ${modifier}${onRoad}`.trim();
    case 'roundabout':
    case 'rotary': return `Enter the roundabout${onRoad}`.trim();
    case 'continue': return `Continue ${modifier}${viaRoad}`.trim();
    default: return `Continue${viaRoad}`.trim() || 'Continue';
  }
}

// --- Geo helpers for driving the nav-screen marker along a real route ---

function haversineMeters([lng1, lat1], [lng2, lat2]) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// Precompute cumulative distance (meters) at each coordinate, for O(1) lookup setup.
export function buildCumulativeDistances(coordinates) {
  const cum = [0];
  for (let i = 1; i < coordinates.length; i++) {
    cum.push(cum[i - 1] + haversineMeters(coordinates[i - 1], coordinates[i]));
  }
  return cum;
}

// fraction: 0..1 of total route distance. Returns { lat, lng }.
export function pointAtFraction(coordinates, cumulativeDistances, fraction) {
  if (!coordinates.length) return null;
  const total = cumulativeDistances[cumulativeDistances.length - 1];
  const target = Math.max(0, Math.min(1, fraction)) * total;

  let i = 1;
  while (i < cumulativeDistances.length && cumulativeDistances[i] < target) i++;
  if (i >= coordinates.length) i = coordinates.length - 1;

  const prevDist = cumulativeDistances[i - 1];
  const segLen = cumulativeDistances[i] - prevDist;
  const segT = segLen > 0 ? (target - prevDist) / segLen : 0;
  const [lng1, lat1] = coordinates[i - 1];
  const [lng2, lat2] = coordinates[i];
  return { lat: lat1 + (lat2 - lat1) * segT, lng: lng1 + (lng2 - lng1) * segT };
}

// Given progress (0-100) and a route's steps (each with .distance in meters),
// find the current instruction text.
export function currentStepText(steps, progressPercent, totalDistanceMeters) {
  if (!steps.length) return '';
  const traveled = (progressPercent / 100) * totalDistanceMeters;
  let acc = 0;
  for (let i = 0; i < steps.length; i++) {
    acc += steps[i].distance;
    if (traveled <= acc) return steps[i].text;
  }
  return steps[steps.length - 1].text;
}
