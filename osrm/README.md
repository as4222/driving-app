# Local routing backend (Project-OSRM/osrm-backend)

The app calls a self-hosted [OSRM](https://github.com/Project-OSRM/osrm-backend)
instance for real driving directions (route geometry, distance, duration,
turn-by-turn steps, and alternative routes) around LA. Requires
[Docker](https://docs.docker.com/get-docker/).

## Start it

```bash
cd osrm
./setup.sh          # one-time: downloads an LA-metro OSM extract and preprocesses it (~5-15 min)
docker compose up -d
```

This serves the routing API at `http://localhost:5000`. The frontend
(`safety-nav-app`) expects it there — see `src/osrm.js`.

## Verify it's working

```bash
curl "http://localhost:5000/route/v1/driving/-118.4014,34.0211;-118.4695,33.9850?overview=false"
```

You should get back JSON with a `code: "Ok"` and a `routes` array.

## Stop it

```bash
docker compose down
```

## Notes

- `setup.sh` downloads a pre-built Los Angeles extract from BBBike. If that
  URL has moved, the script prints a manual fallback (Geofabrik + `osmium
  extract`) — see the script's error output.
- Downloaded/processed OSM data lives in `osrm/data/` and is gitignored; it's
  regenerated locally by `setup.sh`, not committed.
- This only covers the LA metro bounding box the app's mock destinations sit
  in. Routing outside that area will fail.
