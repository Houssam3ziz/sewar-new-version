"use client";
import {
  APIProvider,
  Map,
  AdvancedMarker,
  Pin,
} from "@vis.gl/react-google-maps";

export default function Location({
  geo,
  address,
}: {
  geo: { lat: number; lng: number } | null;
  address: string | null;
}) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID;
  const hasCoordinates =
    geo &&
    Number.isFinite(geo.lat) &&
    Number.isFinite(geo.lng) &&
    Math.abs(geo.lat) <= 90 &&
    Math.abs(geo.lng) <= 180;

  if (!apiKey || !mapId || !hasCoordinates) {
    const query = address || (hasCoordinates ? `${geo.lat},${geo.lng}` : null);
    if (!query) return null;

    return (
      <a
        className="flex h-full min-h-48 w-full items-center justify-center bg-bg px-6 text-center text-sm font-bold text-theme"
        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`}
        target="_blank"
        rel="noreferrer">
        عرض الموقع على خرائط Google
      </a>
    );
  }

  return (
    <APIProvider apiKey={apiKey}>
      <div className="h-full w-full overflow-hidden rounded-2xl border border-white/10 shadow-lg">
        <Map
          defaultCenter={geo}
          defaultZoom={12}
          gestureHandling={"greedy"}
          disableDefaultUI={false}
          mapId={mapId}>
          <AdvancedMarker position={geo}>
            <Pin
              background={"#D4AF37"}
              glyphColor={"#000"}
              borderColor={"#000"}
            />
          </AdvancedMarker>
        </Map>
      </div>
    </APIProvider>
  );
}
