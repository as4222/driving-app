#!/usr/bin/env bash
# One-time setup: downloads an LA-metro OpenStreetMap extract and preprocesses
# it into the routing graph osrm-routed serves on localhost:5000.
#
# Usage:
#   cd osrm && ./setup.sh
#   docker compose up -d
set -euo pipefail
cd "$(dirname "$0")"

DATA_DIR="./data"
PBF="$DATA_DIR/losangeles.osm.pbf"
GRAPH="$DATA_DIR/losangeles.osrm"
IMAGE="osrm/osrm-backend"

# Bounding box covering the LA-metro places this app references
# (Santa Monica/Venice, Culver City, DTLA, Griffith, Sherman Oaks, LAX).
MIN_LON=-118.70
MIN_LAT=33.70
MAX_LON=-117.95
MAX_LAT=34.35

mkdir -p "$DATA_DIR"

if [ ! -f "$PBF" ]; then
  echo "Downloading LA-metro OSM extract..."
  if ! curl -fL --retry 3 -o "$PBF" "https://download.bbbike.org/osm/bbbike/LosAngeles/LosAngeles.osm.pbf"; then
    rm -f "$PBF"
    cat <<EOF
Automatic download failed (BBBike's pre-built LA extract may have moved).

Manual fallback:
  1. Download the California extract from Geofabrik:
     https://download.geofabrik.de/north-america/us/california-latest.osm.pbf
  2. Clip it to the LA metro bounding box with osmium-tool:
     docker run --rm -v "\$(pwd)/data:/data" osmium/osmium-tool osmium extract \\
       -b ${MIN_LON},${MIN_LAT},${MAX_LON},${MAX_LAT} \\
       /data/california-latest.osm.pbf -o /data/losangeles.osm.pbf
  3. Re-run this script.
EOF
    exit 1
  fi
fi

if [ ! -f "$GRAPH" ]; then
  echo "Extracting driving graph (osrm-extract)..."
  docker run --rm -v "$(pwd)/data:/data" "$IMAGE" \
    osrm-extract -p /opt/car.lua /data/losangeles.osm.pbf

  echo "Partitioning (osrm-partition)..."
  docker run --rm -v "$(pwd)/data:/data" "$IMAGE" \
    osrm-partition /data/losangeles.osrm

  echo "Customizing (osrm-customize)..."
  docker run --rm -v "$(pwd)/data:/data" "$IMAGE" \
    osrm-customize /data/losangeles.osrm
fi

echo ""
echo "Done. Start the routing server with:"
echo "  docker compose up -d"
echo "It will listen on http://localhost:5000"
