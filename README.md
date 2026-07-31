# Handoff: Safety-Focused Navigation App (LA Teens)

## Overview
A mobile navigation app that routes drivers — specifically LA-area teens — along the *safest* path rather than the fastest, using accident/hazard data and personal driving-avoidance preferences. Core loop: sign up → search a destination → set driving preferences (once) → compare Safest/Balanced/Fastest routes → simulated turn-by-turn navigation with real-time hazard alerts → parent/guardian trip sharing.

## About the Design Files
The files in this bundle (`Safety Nav App.dc.html`, `ios-frame.jsx`, `support.js`) are **design references built in an internal HTML prototyping format** — not production code. `support.js` is prototyping-tool runtime scaffolding and should be **ignored/discarded** by the developer. `ios-frame.jsx` is just a visual iPhone bezel for prototype presentation — not a real device frame component. The actual task is to **recreate this design and its interactions in the target codebase's environment** (React Native, SwiftUI, Kotlin/Compose, or whatever the team's stack is) and wire it to **real, live data sources** (see "Real-World Integration Requirements" below) — this prototype currently uses hardcoded LA place names and fabricated accident data because it has no live backend or API access.

## Fidelity
**High-fidelity for layout, flow, and visual style** (colors, spacing, type sizes, iconography style are final-ish); **low-fidelity/simulated for data and backend behavior** — location search, maps, accident data, and hazard alerts are all mocked with static/fake data and must be replaced with real integrations.

## Implementation status
The `safety-nav-app/` folder is a working React app (not the prototype format below) that implements all 6 screens and item #2 below with real, self-hosted routing — see `safety-nav-app/README.md` and `osrm/README.md` for how to run it locally. Items #1, #3, #4, and #5 are still outstanding.

## Real-World Integration Requirements (critical — read first)
This prototype cannot call external APIs or a backend. To make it a real functioning app:
1. **Geocoding / Places search** — Google Places Autocomplete API or Mapbox Geocoding API for the "search a place or address" and "Current Location" fields (needs API key + billing).
2. **Maps & routing** — ~~Google Maps Platform (Directions API + Roads API) or Mapbox Directions~~ — **done**: self-hosted [Project-OSRM/osrm-backend](https://github.com/Project-OSRM/osrm-backend) (`/osrm`) for real polylines, turn-by-turn instructions, ETA, and alternative routes, rendered on real OpenStreetMap tiles via Leaflet (`safety-nav-app/src/MapView.jsx`) — no API key/billing needed. The GPS puck during navigation is still a simulated animation (no real device GPS in a browser).
3. **Accident/safety data** — Los Angeles collision data is publicly available:
   - LA GeoHub / TIMS (Transportation Injury Mapping System, UC Berkeley SafeTREC) — statewide SWITRS collision records, filterable to LA.
   - City of LA Vision Zero high-injury network data (data.lacity.org).
   Ingest this into a backend service that scores/ranks candidate routes by nearby collision density, severity, and type (matches the app's "avoid" categories: unprotected lefts, school zones, busy intersections, etc.).
4. **Real-time hazard alerts** — a live incident feed (Waze CCP, Google Roads incidents, or Caltrans QuickMap/511 feed) plus push notifications (APNs/FCM).
5. **Backend & accounts** — user auth, teen profile, parent/guardian linking, trip history, and a live-location-sharing channel (e.g., WebSocket or Firebase Realtime DB) for the parent dashboard/notifications.
6. **Native shell** — React Native or native iOS/Android for real GPS, background location, and push notifications (not achievable in a web prototype).

## Screens / Views

### 1. Sign Up
- **Purpose:** Collect teen driver identity to create an account.
- **Layout:** Single column, top-padded 80px, 24px side padding, 22px gap between blocks.
- **Fields:** Name (text), Phone number (text) — no age/grade field.
- **Components:** Two labeled inputs (white bg `#fff`, border `#D6EAE3`, radius 12px, padding 13x14px, font 15px). Primary CTA button "Get Started" full-width, radius 14px, padding 15px, font 16px/700, background `#1477E6` when valid / `#D6EAE3` when name is empty, white text.
- **Copy:** Heading "Drive with confidence" (26px/700, color `#13293D`), subhead "Built for LA teens — the calmest way to every drive. Tell us a bit about you to get started." (14px, color `#5C7683`).

### 2. Home
- **Purpose:** Show current-location map + search entry point + frequent destinations.
- **Layout:** Top 280px map area (schematic SVG standing in for a real map tile), overlaid search card; below, a scrollable content area with an info banner and a "Frequently visited" list.
- **Map overlay:** Profile avatar button (top right, circular, initials, bg `#1477E6`), a two-row search card (white, radius 16px, shadow) — row 1 "Current Location" (from/start field), row 2 "Search a place or address" (destination field, triggers autocomplete suggestions dropdown below the card).
- **Info banner:** light blue bg `#E1F0FF` / green text `#0F5132` variant used elsewhere — copy: "Routes are ranked using patterns modeled on LA's public Vision Zero traffic-safety data — not a live feed." (must become literal/accurate once real data is wired in).
- **Frequently visited list:** cards showing place name + visit-frequency subtext (e.g., "Visited 14x this month"), pin icon, chevron. Tapping navigates to Preferences (first time) or Routes (subsequent times).

### 3. Driving Preferences (full page)
- **Purpose:** Configure avoidance settings. Shown automatically once, on the very first route search; afterwards only reachable via Profile → "Driving Preferences".
- **Layout:** Header with back button + "Driving Preferences" title (+ "Before we route you to {destination}" subtitle only in first-run flow mode). Two-tab segmented control: "General" / "Map Areas".
- **General tab:** "Easiest route" toggle (fewer turns/major intersections) + a list of 8 avoid-toggles: Freeways, Unprotected lefts, Truck-heavy routes, Difficult parking destinations, Steep or windy roads, Busy intersections, School pickup/dropoff zones, Downtowns/congested areas. Each row: label left, iOS-style toggle switch right (on = `#16A34A` green track, off = `#D6EAE3`).
- **Map Areas tab:** schematic map with 3 tappable pin markers representing specific intersections/areas the user can mark to avoid always (e.g., "La Cienega & Venice Blvd", "405 Fwy On-Ramp – Sepulveda", "DTLA 110/101 Interchange"), plus a list view of the same with Avoided/Allowed status.
- **Continue button:** only shown in first-run flow mode; advances to Routes and marks preferences as "set" (skips this screen on all future searches until user edits from Profile).

### 4. Routes
- **Purpose:** Compare 3 generated routes and pick one.
- **Layout:** Header (back + "3 routes to {destination}"), a 190px schematic map showing the selected route's polyline + accident hotspot dots (always visible, no toggle), a time-vs-safety slider ("Faster" ↔ "Safer", updates a "Balanced/Leaning safety/Leaning speed" label), a vertical list of 3 route cards, and a bottom "Start Navigation" button (disabled until a route is selected).
- **Route card fields:** colored dot + name, time in minutes, distance + a route-specific note (e.g., "Avoids the 405 & busy intersections"), and a "SAFETY {score}" label colored to match route color.
- **Route color coding:** Safest = green `#16A34A`, Balanced = blue `#1477E6`, Fastest = orange `#F2994A` (previously red — user asked to soften this).
- **Safety score note:** In this prototype the 0–100 score is a static demo number per route, meant to represent relative collision frequency/severity along that path. It is NOT computed from real data — a real implementation should compute it from ingested collision records (see Integration Requirements #3).

### 5. Navigating
- **Purpose:** Simulated turn-by-turn navigation.
- **Layout:** Full-bleed schematic map with an animated GPS marker moving along the selected route's path (SVG `path.getPointAtLength`, driven by a progress timer — replace with real GPS position in production), a top alert banner area, and a bottom instruction card.
- **Alert banner:** appears/disappears (slide down animation, auto-dismiss ~4.5s) with hazard messages tied to progress checkpoints per route (e.g., crash reports, road debris, "clear roads" for the safest route). Colored by severity: danger (`#FBEBE3`/`#9E4A32`), caution (`#FCF1DA`/`#8A650F`), info (`#E9F5EF`/`#2E6B52`).
- **Trip-sharing pill:** small dark pill "Sharing trip with {parent name}" shown top-left when a parent is connected and location sharing is enabled.
- **Bottom card:** turn icon + current instruction text, ETA minutes + remaining distance, "End"/"Done" button.
- **Arrival:** on reaching 100% progress, if a parent is connected with sharing on, an info alert fires: "{parent} was notified you've arrived" (stand-in for a real push notification).

### 6. Profile
- **Purpose:** View/edit account, manage parent/guardian connection, and reach Preferences settings.
- **Layout:** Header (back + "Profile"), avatar + name/phone, a "Parent / Guardian" section, and a "Driving Preferences" row (links back into the Preferences screen in "edit" mode — no auto-advance to Routes).
- **Parent/Guardian — not connected state:** explanatory copy + "Connect a parent" button which reveals a small form (parent name, phone/email) and "Send Invite".
- **Parent/Guardian — connected state:** "Connected with {name}" + two toggles ("Share live location during trips", "Notify on arrival & route changes") + "Disconnect" link.

## Interactions & Behavior
- Preferences persist after the first save (`prefsSet` flag) — subsequent destination searches skip straight to Routes.
- Destination search filters a fixed in-memory list of ~12 real LA place names/addresses as the user types (case-insensitive substring match, max 5 suggestions); selecting one goes to Preferences (first time) or Routes.
- Selecting a route highlights its card (colored border + shadow) and updates the map preview + enables Start Navigation.
- Time-vs-safety slider is currently cosmetic (updates a label only) — in production it should re-rank/re-generate the route list.
- Navigation progress runs on a `setInterval` (140ms tick, +0.9% per tick) — purely a demo animation; replace with real device GPS updates.
- All toggles are simple boolean state with an animated knob (translateX 0/19px).

## State Management
Key state needed in production: authenticated user profile (name, phone), `prefsSet` boolean + full preferences object (8 avoid-booleans + easiest-route boolean + map-area avoid list), current trip (origin, destination, selected route, progress/position), parent-link object (connected boolean, parent contact, share-location boolean, notify boolean), and a queue of active hazard alerts for the current trip.

## Design Tokens
- **Colors:** background wash `#EAF5F1`, surface `#FFFFFF`, primary text `#13293D`, secondary text `#5C7683`, light borders/fills `#D6EAE3` / `#E3F3EC`, primary action blue `#1477E6`, safest-route green `#16A34A`, balanced-route blue `#1477E6`, fastest-route orange `#F2994A`, hotspot amber `#E0A93B`, info banner bg `#E1F0FF` / text `#0F5132`, alert danger `#FBEBE3`/`#9E4A32`, alert caution `#FCF1DA`/`#8A650F`, alert info `#E9F5EF`/`#2E6B52`.
- **Typography:** System font (SF Pro / -apple-system). Screen titles 19–26px/700. Body 13–15px/400–600. Micro labels 11–12.5px/600, often uppercase with 0.4px letter-spacing.
- **Radius:** Cards/inputs 12–16px. Buttons 14px. Pills 100px (full round). Avatars/toggles fully round.
- **Shadows:** Soft, e.g. `0 8px 20px rgba(0,0,0,0.15)` for floating search card, `0 -6px 20px rgba(0,0,0,0.08)` for bottom nav sheet.

## Assets
No external image/icon assets — all icons are inline hand-drawn SVGs (chevrons, pins, search glass, warning triangle, toggle/segmented-control chrome). Map visuals are schematic SVG grids standing in for real map tiles; must be replaced with a real map SDK view.

## Files
- `Safety Nav App.dc.html` — full prototype (all 6 screens, layout + interaction logic).
- `ios-frame.jsx` — cosmetic iPhone bezel used only for presenting the prototype; not needed in production.
- `support.js` — prototyping-tool runtime; discard.
