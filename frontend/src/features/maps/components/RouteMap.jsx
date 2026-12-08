import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';

function markerIcon(label) {
  return L.divIcon({
    className: '',
    html: `<div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:999px;background:#0F6E6A;color:#fff;font-size:12px;font-weight:700;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.2)">${label}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -14],
  });
}

function FitBounds({ positions }) {
  const map = useMap();

  useEffect(() => {
    if (positions.length === 1) {
      map.setView(positions[0], 10);
    } else if (positions.length > 1) {
      map.fitBounds(L.latLngBounds(positions).pad(0.18));
    }
  }, [map, positions]);

  return null;
}

export default function RouteMap({ destinations }) {
  const points = useMemo(
    () =>
      (destinations ?? []).filter(
        (item) =>
          item.has_coordinates &&
          item.latitude !== null &&
          item.longitude !== null,
      ),
    [destinations],
  );

  const positions = useMemo(
    () =>
      points.map((item) => [
        Number(item.latitude),
        Number(item.longitude),
      ]),
    [points],
  );

  const centre = positions[0] ?? [12.9716, 77.5946];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-surface">
      <MapContainer
        center={centre}
        zoom={6}
        scrollWheelZoom
        className="h-[420px] w-full"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitBounds positions={positions} />

        {positions.length > 1 && (
          <Polyline
            positions={positions}
            pathOptions={{ color: '#13887F', weight: 4, opacity: 0.85 }}
          />
        )}

        {points.map((item, index) => (
          <Marker
            key={item.id}
            position={positions[index]}
            icon={markerIcon(item.display_order ?? index + 1)}
          >
            <Popup>
              <b>{item.name}</b>
              {item.location && <div className="text-xs">{item.location}</div>}
              <a
                href={item.navigation_url}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-primary"
              >
                Open navigation
              </a>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {points.length === 0 && (
        <p className="absolute inset-x-4 bottom-4 rounded-xl bg-white/90 px-4 py-2 text-center text-xs text-ink-2 shadow-sm">
          Add location information to destinations to see them on the map.
        </p>
      )}
    </div>
  );
}
