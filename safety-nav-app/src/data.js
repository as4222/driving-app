export const laPlaces = [
  { id: 'grove', label: 'The Grove', sub: '189 The Grove Dr, Los Angeles' },
  { id: 'venice', label: 'Venice Beach', sub: '1800 Ocean Front Walk, Venice' },
  { id: 'ucla', label: 'UCLA Campus', sub: '405 Hilgard Ave, Los Angeles' },
  { id: 'culvermall', label: 'Westfield Culver City', sub: '6000 Sepulveda Blvd, Culver City' },
  { id: 'griffith', label: 'Griffith Observatory', sub: '2800 E Observatory Rd, LA' },
  { id: 'silverlake', label: 'Silver Lake Reservoir', sub: '1850 W Silver Lake Dr, LA' },
  { id: 'shermanoaks', label: 'Sherman Oaks Galleria', sub: '15301 Ventura Blvd, Sherman Oaks' },
  { id: 'dtla', label: 'Arts District DTLA', sub: '800 Traction Ave, Los Angeles' },
  { id: 'smpier', label: 'Santa Monica Pier', sub: '200 Santa Monica Pier' },
  { id: 'westchesterrec', label: 'Westchester Rec Center', sub: '7000 W Manchester Ave, LA' },
  { id: 'cchs', label: 'Culver City High School', sub: '4401 Elenda St, Culver City' },
  { id: 'lax', label: 'LAX Airport', sub: '1 World Way, Los Angeles' },
];

export const frequentMeta = [
  { id: 'school', label: 'Culver City High School', sub: 'Visited 14x this month' },
  { id: 'friend', label: "Maya's House · Silver Lake", sub: 'Visited 9x this month' },
  { id: 'practice', label: 'Westchester Rec Center', sub: 'Soccer practice · 7x this month' },
];

export const routesData = {
  safest: {
    id: 'safest', name: 'Safest Route', time: 32, distance: 8.4, score: 94,
    note: 'Avoids the 405 & busy intersections', color: '#16A34A', scoreColor: '#16A34A',
    mapPath: 'M40,180 C40,140 75,140 75,105 C75,68 40,68 40,35 C40,15 100,15 130,10',
    navPath: 'M50,370 C50,300 110,300 110,225 C110,150 55,150 55,80 C55,35 160,35 210,15',
    hotspots: [],
    turns: [
      { at: 0, text: 'Head north on Overland Ave' },
      { at: 22, text: 'Turn right onto Palms Blvd, avoiding the 405 on-ramp' },
      { at: 48, text: 'Continue straight past Culver City High School' },
      { at: 74, text: 'Turn left onto Motor Ave' },
      { at: 92, text: 'Arriving at destination on the right' },
    ],
    alerts: [{ at: 38, text: 'Clear roads ahead — no incidents reported on this route', severity: 'info' }],
  },
  balanced: {
    id: 'balanced', name: 'Balanced Route', time: 24, distance: 7.1, score: 78,
    note: '1 busy intersection on Venice Blvd', color: '#1477E6', scoreColor: '#1477E6',
    mapPath: 'M40,180 C60,140 60,105 90,85 C120,65 105,35 130,10',
    navPath: 'M50,370 C80,300 80,225 130,175 C180,125 155,60 210,15',
    hotspots: [{ mx: 95, my: 95, color: '#E0A93B' }],
    turns: [
      { at: 0, text: 'Head north on Overland Ave' },
      { at: 30, text: 'Turn right onto Venice Blvd' },
      { at: 60, text: 'Cross La Cienega intersection — proceed with caution' },
      { at: 88, text: 'Arriving at destination ahead' },
    ],
    alerts: [{ at: 50, text: 'Road debris reported near Venice Blvd — 1 min delay', severity: 'caution' }],
  },
  fastest: {
    id: 'fastest', name: 'Fastest Route', time: 19, distance: 6.5, score: 52,
    note: 'Merges onto the 10 Fwy + 3 intersections', color: '#F2994A', scoreColor: '#F2994A',
    mapPath: 'M40,180 C65,120 65,65 130,10',
    navPath: 'M50,370 C90,260 90,140 210,15',
    hotspots: [{ mx: 82, my: 200, color: '#F2994A' }, { mx: 98, my: 130, color: '#E0A93B' }, { mx: 130, my: 70, color: '#F2994A' }],
    turns: [
      { at: 0, text: 'Head north on Overland Ave' },
      { at: 28, text: 'Merge onto the 10 Fwy East' },
      { at: 62, text: 'Take the La Cienega exit toward Downtown' },
      { at: 90, text: 'Arriving at destination ahead' },
    ],
    alerts: [
      { at: 22, text: 'Crash reported ahead on the 10 Fwy — 4 min delay', severity: 'danger' },
      { at: 70, text: 'Busy intersection ahead at La Cienega — reduce speed', severity: 'caution' },
    ],
  },
};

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

export const avoidMeta = [
  { id: 'spot1', label: 'La Cienega & Venice Blvd', px: 70, py: 70 },
  { id: 'spot2', label: '405 Fwy On-Ramp – Sepulveda', px: 160, py: 120 },
  { id: 'spot3', label: 'DTLA 110/101 Interchange', px: 230, py: 170 },
];

export const alertColors = {
  danger: { bg: '#FBEBE3', border: '#F0CBB8', icon: '#9E4A32' },
  caution: { bg: '#FCF1DA', border: '#F0DDA3', icon: '#8A650F' },
  info: { bg: '#E9F5EF', border: '#C9E6D8', icon: '#2E6B52' },
};
