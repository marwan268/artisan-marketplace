import { useEffect, useRef, useState } from "react";

type LeafletStatic = {
  map: (element: HTMLElement, options: { center: [number, number]; zoom: number }) => any;
  tileLayer: (url: string, options: { attribution: string }) => { addTo: (map: any) => void };
  circleMarker: (
    latLng: [number, number],
    options: { radius: number; color: string; fillColor: string; fillOpacity: number },
  ) => { addTo: (map: any) => any; bindPopup: (content: string) => void };
};

declare global {
  interface Window {
    L?: LeafletStatic;
  }
}

const LEAFLET_JS_CDN = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
const LEAFLET_CSS_CDN = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";

const ensureLeafletCss = () => {
  if (document.getElementById("leaflet-css-cdn")) return;
  const link = document.createElement("link");
  link.id = "leaflet-css-cdn";
  link.rel = "stylesheet";
  link.href = LEAFLET_CSS_CDN;
  document.head.appendChild(link);
};

const ensureLeafletScript = async (): Promise<void> => {
  if (window.L) return;
  const existing = document.getElementById("leaflet-js-cdn") as HTMLScriptElement | null;
  if (existing) {
    await new Promise<void>((resolve) => {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => resolve(), { once: true });
    });
    return;
  }
  await new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.id = "leaflet-js-cdn";
    script.src = LEAFLET_JS_CDN;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Leaflet script"));
    document.body.appendChild(script);
  });
};

interface ArtisanLeafletMapProps {
  lat: number;
  lng: number;
  label: string;
  loadingLabel: string;
}

function ArtisanLeafletMap({
  lat,
  lng,
  label,
  loadingLabel,
}: ArtisanLeafletMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      ensureLeafletCss();
      await ensureLeafletScript();
      if (!mounted || !mapContainerRef.current || !window.L) return;

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      const map = window.L.map(mapContainerRef.current, {
        center: [lat, lng],
        zoom: 12,
      });

      window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);

      const marker = window.L.circleMarker([lat, lng], {
        radius: 9,
        color: "#111827",
        fillColor: "#f59e0b",
        fillOpacity: 0.9,
      }).addTo(map);
      marker.bindPopup(label);

      mapInstanceRef.current = map;
      setIsReady(true);
    };

    init().catch(() => setIsReady(false));

    return () => {
      mounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [lat, lng, label]);

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-2xl border border-border/70 bg-muted/40">
      <div ref={mapContainerRef} className="h-full w-full" />
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
          {loadingLabel}
        </div>
      )}
    </div>
  );
}

export default ArtisanLeafletMap;
