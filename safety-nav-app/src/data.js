// Approximate real-world coordinates for LA-area places referenced by the app.
export const laPlaces = [
  { id: 'grove', label: 'The Grove', sub: '189 The Grove Dr, Los Angeles', lat: 34.0716, lng: -118.3573 },
  { id: 'venice', label: 'Venice Beach', sub: '1800 Ocean Front Walk, Venice', lat: 33.9850, lng: -118.4695 },
  { id: 'ucla', label: 'UCLA Campus', sub: '405 Hilgard Ave, Los Angeles', lat: 34.0689, lng: -118.4452 },
  { id: 'culvermall', label: 'Westfield Culver City', sub: '6000 Sepulveda Blvd, Culver City', lat: 33.9887, lng: -118.3970 },
  { id: 'griffith', label: 'Griffith Observatory', sub: '2800 E Observatory Rd, LA', lat: 34.1184, lng: -118.3004 },
  { id: 'silverlake', label: 'Silver Lake Reservoir', sub: '1850 W Silver Lake Dr, LA', lat: 34.1073, lng: -118.2703 },
  { id: 'shermanoaks', label: 'Sherman Oaks Galleria', sub: '15301 Ventura Blvd, Sherman Oaks', lat: 34.1567, lng: -118.4477 },
  { id: 'dtla', label: 'Arts District DTLA', sub: '800 Traction Ave, Los Angeles', lat: 34.0402, lng: -118.2351 },
  { id: 'smpier', label: 'Santa Monica Pier', sub: '200 Santa Monica Pier', lat: 34.0092, lng: -118.4973 },
  { id: 'westchesterrec', label: 'Westchester Rec Center', sub: '7000 W Manchester Ave, LA', lat: 33.9631, lng: -118.3986 },
  { id: 'cchs', label: 'Culver City High School', sub: '4401 Elenda St, Culver City', lat: 34.0075, lng: -118.3959 },
  { id: 'lax', label: 'LAX Airport', sub: '1 World Way, Los Angeles', lat: 33.9416, lng: -118.4085 },
];

export const frequentMeta = [
  { id: 'school', label: 'Culver City High School', sub: 'Visited 14x this month', lat: 34.0075, lng: -118.3959 },
  { id: 'friend', label: "Maya's House · Silver Lake", sub: 'Visited 9x this month', lat: 34.0900, lng: -118.2706 },
  { id: 'practice', label: 'Westchester Rec Center', sub: 'Soccer practice · 7x this month', lat: 33.9631, lng: -118.3986 },
];

// Default "Current Location" fallback when browser geolocation is unavailable/denied.
// Centered near Culver City, matching the app's original Overland Ave reference point.
export const defaultOrigin = { lat: 34.0211, lng: -118.4014, label: 'Current Location' };

export const generalPrefsMeta = [
  { key: 'freeways', label: 'Freeways' },
  { key: 'lefts', label: 'Unprotected lefts' },
  { key: 'trucks', label: 'Truck-heavy routes' },
  { key: 'parking', label: 'Difficult parking destinations' },
  { key: 'steep', label: 'Steep or windy roads' },
  { key: 'busyIntersections', label: 'Busy intersections' },
  { key: 'schoolZones', label: 'School pickup/dropoff zones' },
  { key: 'downtown', label: 'Downtowns/congested areas' },
];

// Real intersections/interchanges the user can mark to avoid on every route.
export const avoidMeta = [
  { id: 'spot1', label: 'La Cienega & Venice Blvd', lat: 34.0234, lng: -118.3612 },
  { id: 'spot2', label: '405 Fwy On-Ramp – Sepulveda', lat: 34.0011, lng: -118.4278 },
  { id: 'spot3', label: 'DTLA 110/101 Interchange', lat: 34.0559, lng: -118.2410 },
];

export const alertColors = {
  danger: { bg: '#FBEBE3', border: '#F0CBB8', icon: '#9E4A32' },
  caution: { bg: '#FCF1DA', border: '#F0DDA3', icon: '#8A650F' },
  info: { bg: '#E9F5EF', border: '#C9E6D8', icon: '#2E6B52' },
};
