# Safety Nav App

A React + Vite implementation of the Safety-Focused Navigation App prototype
(see the repo root `README.md` for the full product spec).

## Run it

Real driving directions require a local [OSRM](../osrm/README.md) routing
server running first:

```bash
cd ../osrm
./setup.sh          # one-time: downloads an LA-metro OSM extract (~5-15 min)
docker compose up -d
```

Then, in this directory:

```bash
npm install
npm run dev
```

Open the printed `http://localhost:5173` URL. OSRM requests are proxied
through Vite's dev server (see `vite.config.js`) to `http://localhost:5000`.

If the OSRM server isn't running, the Routes screen shows a retry-able error
instead of route cards — everything else in the app still works.

## Stack

- React 19 + Vite
- [Leaflet](https://leafletjs.com/) / [react-leaflet](https://react-leaflet.js.org/) + OpenStreetMap tiles for map display (no API key)
- [Project-OSRM/osrm-backend](https://github.com/Project-OSRM/osrm-backend), self-hosted via Docker, for routing (`src/osrm.js`)
