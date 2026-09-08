"use client";
import {
  APIProvider,
  Map,
  AdvancedMarker,
  Pin,
} from "@vis.gl/react-google-maps";

export default function Location() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY as string;
  if (!apiKey) {
    return <div className="text-red-500">Google Maps API Key is missing!</div>;
  }
  return (
    <APIProvider apiKey={apiKey}>
      <div className="h-full w-full overflow-hidden rounded-2xl border border-white/10 shadow-lg">
        <Map
          defaultCenter={{ lat: 30.0444, lng: 31.2357 }}
          defaultZoom={12}
          gestureHandling={"greedy"}
          disableDefaultUI={false}
          mapId="YOUR_MAP_ID_OR_DEMO_MAP_ID">
          <AdvancedMarker position={{ lat: 30.0444, lng: 31.2357 }}>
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
