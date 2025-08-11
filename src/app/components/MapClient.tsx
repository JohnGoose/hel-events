"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import type { LatLngExpression } from "leaflet";
import type {
  MapContainerProps,
  TileLayerProps,
  MarkerProps,
  PopupProps,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

// Load react-leaflet components only on the client
const MapContainer = dynamic<MapContainerProps>(
  () => import("react-leaflet").then((m) => m.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic<TileLayerProps>(
  () => import("react-leaflet").then((m) => m.TileLayer),
  { ssr: false }
);
const Marker = dynamic<MarkerProps>(
  () => import("react-leaflet").then((m) => m.Marker),
  { ssr: false }
);
const Popup = dynamic<PopupProps>(
  () => import("react-leaflet").then((m) => m.Popup),
  { ssr: false }
);

interface EventItem {
  id: string;
  name: Record<string, string>;
  info_url?: Record<string, string>;
  location?: {
    name?: Record<string, string>;
    position?: {
      latitude?: number;
      longitude?: number;
      coordinates?: [number, number]; // [lon, lat]
    };
  };
  start_time?: string | null;
  end_time?: string | null;
}

export default function MapClient({ events }: { events: EventItem[] }) {
  // Guard against double-mount in dev + only init map on the client
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Create the custom marker icon on the client (no SSR "window" access)
  const [markerIcon, setMarkerIcon] = useState<any>(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { Icon } = await import("leaflet");
      const pinSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="28" height="40" viewBox="0 0 28 40">
  <path d="M14 40s11-12.2 11-22A11 11 0 1 0 3 18c0 9.8 11 22 11 22z" fill="black" opacity=".08"/>
  <path d="M14 38s10-11.1 10-20A10 10 0 1 0 4 18c0 8.9 10 20 10 20z" fill="white"/>
  <circle cx="14" cy="18" r="6.5" fill="#111827" />
</svg>`;
      const icon = new Icon({
        iconUrl: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(pinSvg)}`,
        iconSize: [28, 40],
        iconAnchor: [14, 40],
        popupAnchor: [0, -36],
      });
      if (!cancelled) setMarkerIcon(icon);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const center: LatLngExpression = [60.1699, 24.9384]; // Helsinki

  const markers = useMemo(() => {
    return events
      .map((e) => {
        const pos = e?.location?.position;
        if (!pos) return null;

        let lat: number | undefined;
        let lon: number | undefined;

        if (Array.isArray((pos as any).coordinates) && (pos as any).coordinates.length === 2) {
          lon = (pos as any).coordinates[0];
          lat = (pos as any).coordinates[1];
        } else {
          lat = (pos as any).latitude;
          lon = (pos as any).longitude;
        }

        if (typeof lat !== "number" || typeof lon !== "number") return null;
        return { e, pos: [lat, lon] as LatLngExpression };
      })
      .filter(Boolean) as { e: EventItem; pos: LatLngExpression }[];
  }, [events]);

  // Avoid initializing Leaflet before we have a real DOM
  if (!mounted) return <div className="w-full h-[70vh] rounded-2xl overflow-hidden shadow" />;

  return (
    <div className="w-full h-[70vh] rounded-2xl overflow-hidden shadow">
      <MapContainer
        key="helsinki-map"
        center={center}
        zoom={12}
        style={{ height: "100%", width: "100%" }}
      >
        {/* You can swap to a nicer basemap later; leaving OSM default for now */}
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {markers.map(({ e, pos }) => (
          <Marker key={e.id} position={pos} {...(markerIcon ? { icon: markerIcon } : {})}>
            <Popup>
              <div className="space-y-1">
                <div className="font-semibold">{e.name?.en || e.name?.fi || e.name?.sv || "Event"}</div>
                {e.start_time && <div className="text-xs">Start: {new Date(e.start_time).toLocaleString()}</div>}
                {e.end_time && <div className="text-xs">End: {new Date(e.end_time).toLocaleString()}</div>}
                {e.info_url?.en && (
                  <a className="text-blue-600 underline text-sm" href={e.info_url.en} target="_blank" rel="noreferrer">
                    Details
                  </a>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
