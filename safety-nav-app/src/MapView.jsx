import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

function dotIcon(color, size = 16, pulse = false) {
  return L.divIcon({
    className: 'map-dot-icon-wrap',
    html: `<div class="map-dot-icon${pulse ? ' pulse' : ''}" style="width:${size}px;height:${size}px;background:${color};"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function FitBounds({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (!positions || positions.length < 2) return;
    const bounds = L.latLngBounds(positions.map((p) => [p.lat, p.lng]));
    map.fitBounds(bounds, { padding: [28, 28] });
  }, [map, positions]);
  return null;
}

function RecenterOn({ position, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (!position) return;
    map.setView([position.lat, position.lng], zoom ?? map.getZoom(), { animate: true, duration: 0.2 });
  }, [map, position, zoom]);
  return null;
}

export default function MapView({
  center, zoom = 13, markers = [], polyline = null, fitTo = null, follow = null, followZoom,
  interactive = true, className = '',
}) {
  const containerRef = useRef(null);

  return (
    <div ref={containerRef} className={`map-view ${className}`}>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={zoom}
        zoomControl={false}
        attributionControl={false}
        dragging={interactive}
        scrollWheelZoom={interactive}
        doubleClickZoom={interactive}
        touchZoom={interactive}
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {polyline && (
          <Polyline positions={polyline.positions.map((p) => [p.lat, p.lng])} pathOptions={{ color: polyline.color, weight: polyline.weight ?? 5, lineCap: 'round', lineJoin: 'round' }} />
        )}
        {markers.map((m, i) => (
          <Marker
            key={m.key ?? i}
            position={[m.position.lat, m.position.lng]}
            icon={dotIcon(m.color, m.size, m.pulse)}
            eventHandlers={m.onClick ? { click: m.onClick } : undefined}
          />
        ))}
        {fitTo && <FitBounds positions={fitTo} />}
        {follow && <RecenterOn position={follow} zoom={followZoom} />}
      </MapContainer>
    </div>
  );
}
