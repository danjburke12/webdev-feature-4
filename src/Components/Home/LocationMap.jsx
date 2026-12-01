import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { CloudRain, Maximize2, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { Button } from "@/Components/ui/button";
import { Card, CardTag } from "@/Components/ui/card";

// Free map sources: OpenStreetMap base tiles and the Iowa Environmental
// Mesonet's NEXRAD radar mosaic (US only). Neither needs a key.
const BASE_TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const RADAR_TILES =
  "https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0/nexrad-n0q-900913/{z}/{x}/{y}.png";

const labelFor = (place) => place.neighborhood || place.city || place.zip;

// Pin for a saved location; featured ones are larger and starred.
const pinIcon = (isFeatured) =>
  L.divIcon({
    className: "", // drop Leaflet's default white square
    html: `<span class="map-pin${isFeatured ? " map-pin-featured" : ""}">${isFeatured ? "★" : ""}</span>`,
    iconSize: isFeatured ? [34, 34] : [22, 22],
    iconAnchor: isFeatured ? [17, 17] : [11, 11],
    popupAnchor: [0, isFeatured ? -17 : -11],
  });

// Popup content built from text nodes, so place names are never read as HTML.
const popupFor = ({ place, weather, isFeatured }) => {
  const box = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = `${labelFor(place)}${isFeatured ? " (featured)" : ""}`;
  const detail = document.createElement("div");
  detail.textContent = weather
    ? `${place.zip} · ${weather.current}° ${weather.conditions}`
    : place.zip;
  box.append(title, detail);
  return box;
};

// Zoom and pan so every pin is visible and the group sits in the middle.
const fitPins = (map, bounds) =>
  map.fitBounds(bounds, { padding: [40, 40], maxZoom: 9, animate: false });

// A Leaflet map of the saved locations, sized by its parent. `interactive`
// turns on scroll-wheel zoom (used for the large map in the dialog).
// `tiles` is Home's list of { id, place, weather, isFeatured }.
const MapView = ({ tiles, showRadar, interactive = false, label }) => {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const boundsRef = useRef(null); // area covering all pins, to keep them centered
  const movedRef = useRef(false); // true once the user pans or zooms by hand

  // create the map once
  useEffect(() => {
    const map = L.map(containerRef.current, {
      scrollWheelZoom: interactive,
      attributionControl: false,
    });
    L.tileLayer(BASE_TILES, { maxZoom: 18 }).addTo(map);
    map.setView([39.5, -98.35], 3); // continental US until pins load
    mapRef.current = map;

    // keep the map drawn correctly when its box changes size, and, unless the
    // user has moved the map, keep the pins centered in the new size
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
      if (boundsRef.current && !movedRef.current) fitPins(map, boundsRef.current);
    });
    observer.observe(containerRef.current);

    const container = containerRef.current;
    const markMoved = () => {
      movedRef.current = true;
    };
    container.addEventListener("pointerdown", markMoved);
    container.addEventListener("wheel", markMoved, { passive: true });

    return () => {
      container.removeEventListener("pointerdown", markMoved);
      container.removeEventListener("wheel", markMoved);
      observer.disconnect();
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // draw the pins and zoom to fit them
  useEffect(() => {
    const map = mapRef.current;
    const pins = tiles.filter(
      ({ place }) => Number.isFinite(place.latitude) && Number.isFinite(place.longitude)
    );
    if (!map || pins.length === 0) return;

    const markers = pins.map((tile) =>
      L.marker([tile.place.latitude, tile.place.longitude], {
        icon: pinIcon(tile.isFeatured),
        title: labelFor(tile.place),
        alt: `${labelFor(tile.place)}${tile.isFeatured ? ", featured location" : ""}`,
        zIndexOffset: tile.isFeatured ? 1000 : 0,
      }).bindPopup(popupFor(tile))
    );
    const group = L.featureGroup(markers).addTo(map);
    map.invalidateSize();
    boundsRef.current = group.getBounds();
    movedRef.current = false;
    fitPins(map, boundsRef.current);

    return () => group.remove();
  }, [tiles]);

  // radar overlay
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !showRadar) return;
    const radar = L.tileLayer(RADAR_TILES, { opacity: 0.6, maxZoom: 18 }).addTo(map);
    return () => radar.remove();
  }, [showRadar]);

  // Leaflet adds its own classes to the map element, so it gets a wrapper
  return (
    <div className="relative isolate z-0 h-full w-full border-2 border-foreground">
      <div ref={containerRef} role="region" aria-label={label} className="h-full w-full" />
      {showRadar && <RadarLegend />}
    </div>
  );
};

// Standard weather-radar reflectivity colors, lightest precipitation first.
const RADAR_SCALE =
  "linear-gradient(to right, #04e9e7, #019ff4, #0300f4, #02fd02, #01c501, #008e00, #fdf802, #e5bc00, #fd9500, #fd0000, #d40000, #bc0000, #f800fd, #9854c6)";

// Key for the radar overlay, shown in the map's bottom-left corner.
const RadarLegend = () => (
  <div className="pointer-events-none absolute bottom-2 left-2 z-[1001] flex w-40 max-w-[60%] flex-col gap-1 rounded-sm border-2 border-foreground bg-card px-2 py-1.5 text-[10px] leading-tight font-bold text-card-foreground shadow-[3px_3px_0_var(--foreground)]">
    <span className="tracking-wider uppercase">Radar: precipitation</span>
    <span
      aria-hidden="true"
      className="h-2.5 w-full border-2 border-foreground"
      style={{ background: RADAR_SCALE }}
    />
    <span className="flex justify-between">
      <span>Light</span>
      <span>Moderate</span>
      <span>Heavy</span>
    </span>
  </div>
);

const RadarButton = ({ showRadar, onToggle }) => (
  <Button
    type="button"
    size="sm"
    variant={showRadar ? "default" : "outline"}
    aria-pressed={showRadar}
    onClick={onToggle}
  >
    <CloudRain aria-hidden="true" />
    Radar
  </Button>
);

// Map card for Home: a map of the user's saved locations with a radar overlay.
// It fills its column; "Expand" opens a larger copy of the map in a dialog.
const LocationMap = ({ tiles }) => {
  const [showRadar, setShowRadar] = useState(true);
  const toggleRadar = () => setShowRadar((value) => !value);

  return (
    <Card className="rise mt-4 gap-3 p-3 lg:mt-0 lg:h-full" style={{ "--i": 1 }}>
      <CardTag>Your locations</CardTag>
      <div className="h-72 w-full lg:h-auto lg:min-h-0 lg:flex-1">
        <MapView tiles={tiles} showRadar={showRadar} label="Map of your saved locations" />
      </div>
      <div className="flex flex-wrap gap-3">
        <RadarButton showRadar={showRadar} onToggle={toggleRadar} />

        <Dialog.Root>
          <Dialog.Trigger asChild>
            <Button type="button" size="sm" variant="outline">
              <Maximize2 aria-hidden="true" />
              Expand
            </Button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
            <Dialog.Content
              aria-describedby={undefined}
              className="fixed top-1/2 left-1/2 z-50 flex h-[min(46rem,calc(100svh-4rem))] w-[min(72rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 rounded-lg border-2 border-foreground bg-card p-4 text-card-foreground shadow-[5px_5px_0_var(--accent)] outline-none"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Dialog.Title className="font-heading text-xl leading-tight uppercase">
                  Your locations
                </Dialog.Title>
                <div className="flex flex-wrap gap-3">
                  <RadarButton showRadar={showRadar} onToggle={toggleRadar} />
                  <Dialog.Close asChild>
                    <Button type="button" size="sm" variant="outline">
                      <X aria-hidden="true" />
                      Close
                    </Button>
                  </Dialog.Close>
                </div>
              </div>
              <div className="min-h-0 flex-1">
                <MapView
                  tiles={tiles}
                  showRadar={showRadar}
                  interactive
                  label="Large map of your saved locations"
                />
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </Card>
  );
};

export default LocationMap;
