import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import { Icon, type Map as LeafletMap } from "leaflet";
import { MapPin, LocateFixed } from "lucide-react";
import { Button } from "@/components/ui/button";

import "leaflet/dist/leaflet.css";

const MOROCCO_CENTER = { lat: 31.7917, lng: -7.0926 };
const DEFAULT_ZOOM = 6;
const PLACED_ZOOM = 13;

const markerIcon = new Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface Coordinates {
  lat: number;
  lng: number;
}

interface LocationMapPickerProps {
  value: Coordinates | null;
  onChange: (coords: Coordinates | null) => void;
}

function ClickHandler({ onChange }: { onChange: (coords: Coordinates) => void }) {
  useMapEvents({
    click(e) {
      onChange({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

export function LocationMapPicker({ value, onChange }: LocationMapPickerProps) {
  const mapRef = useRef<LeafletMap | null>(null);
  const [locating, setLocating] = useState(false);

  const center = value ?? MOROCCO_CENTER;
  const zoom = value ? PLACED_ZOOM : DEFAULT_ZOOM;

  useEffect(() => {
    if (value && mapRef.current) {
      mapRef.current.flyTo(value, PLACED_ZOOM, { duration: 0.8 });
    }
  }, [value]);

  const handleLocateMe = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        onChange(coords);
        mapRef.current?.flyTo(coords, PLACED_ZOOM, { duration: 1 });
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const handleClear = () => {
    onChange(null);
    mapRef.current?.flyTo(MOROCCO_CENTER, DEFAULT_ZOOM, { duration: 0.8 });
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium flex items-center gap-1.5">
          <MapPin className="h-4 w-4" />
          Pin your location on the map
        </label>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleLocateMe}
            disabled={locating}
          >
            <LocateFixed className="h-3.5 w-3.5" />
            {locating ? "Locating..." : "Use my location"}
          </Button>
          {value && (
            <Button type="button" variant="outline" size="sm" onClick={handleClear}>
              Clear pin
            </Button>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border">
        <MapContainer
          center={center}
          zoom={zoom}
          className="h-[300px] w-full"
          ref={mapRef}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onChange={onChange} />
          {value && <Marker position={value} icon={markerIcon} />}
        </MapContainer>
      </div>

      {value && (
        <p className="text-xs text-muted-foreground">
          Coordinates: {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
        </p>
      )}
      {!value && (
        <p className="text-xs text-muted-foreground">
          Click on the map or use "Use my location" to set your coordinates
        </p>
      )}
    </div>
  );
}
