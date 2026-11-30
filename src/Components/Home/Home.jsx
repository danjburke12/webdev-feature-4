import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  getPrimaryLocation,
  getSavedLocations,
  placeFromEntry,
} from "../../Common/Services/locationService";
import { getWeatherForLocations } from "../../Common/Services/weatherService";
import { Button } from "@/Components/ui/button";
import DailyBrief from "./DailyBrief";
import LocationMap from "./LocationMap";
import LocationTile from "./LocationTile";

const NAV_HEIGHT = 96; // px the floating nav covers at the top of the window
const MAP_MARGIN = 24; // px kept clear below the map

// Home: the daily brief for the primary location, then one tile per saved
// location with its weather and local news. Primary location comes first.
const Home = () => {
  const [tiles, setTiles] = useState([]); // [{ id, place, weather, isPrimary }]
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const mapColumnRef = useRef(null);

  // The map starts level with the first location tile and, with the page at
  // the top, reaches the bottom of the window. Its height is based on where
  // its column sits on the page, so it stays the same while scrolling.
  useEffect(() => {
    const column = mapColumnRef.current;
    if (!column) return;

    const update = () => {
      const pageTop = column.getBoundingClientRect().top + window.scrollY;
      const top = Math.max(pageTop, NAV_HEIGHT);
      const height = Math.max(window.innerHeight - top - MAP_MARGIN, 240);
      column.style.setProperty("--map-height", `${height}px`);
    };
    update();

    // the column also moves when content above it (the brief) changes size
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [tiles.length]);

  useEffect(() => {
    const load = async () => {
      const savedLocations = await getSavedLocations();
      // weather failing should not hide the news
      const reports = await getWeatherForLocations(savedLocations).catch(() => []);
      const primaryId = getPrimaryLocation(savedLocations)?.id;

      return savedLocations
        .map((entry) => ({
          id: entry.id,
          place: placeFromEntry(entry),
          weather: reports.find((report) => report.id === entry.id) ?? null,
          isPrimary: entry.id === primaryId,
        }))
        .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
    };

    load()
      .then(setTiles)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-lg font-bold">Loading your locations...</p>;

  const primary = tiles[0];

  return (
    <div className="flex flex-col gap-9">
      <h1 className="loud-title text-4xl sm:text-6xl">Home</h1>
      {error ? (
        <p
          role="alert"
          className="rounded-md border-2 border-foreground bg-destructive px-3 py-2 font-bold text-destructive-foreground"
        >
          {error}
        </p>
      ) : tiles.length === 0 ? (
        <div className="flex flex-col items-start gap-4">
          <p className="text-lg font-bold">
            No locations yet. Add a zip code to see its weather and news here.
          </p>
          <Button asChild>
            <Link to="/locations">Add a location</Link>
          </Button>
        </div>
      ) : (
        // brief across the top; below it the location tiles take the left three
        // quarters and the map the right quarter, starting level with the tiles
        <div className="flex flex-col gap-9">
          <DailyBrief place={primary.place} weather={primary.weather} />
          <div className="grid items-start gap-9 lg:grid-cols-4">
          <ul className="flex min-w-0 flex-col gap-9 lg:col-span-3">
            {tiles.map((tile, index) => (
              <li key={tile.id}>
                <LocationTile
                  place={tile.place}
                  weather={tile.weather}
                  isPrimary={tile.isPrimary}
                  index={index}
                />
              </li>
            ))}
          </ul>
          {/* sticks below the nav and fills the rest of the window height */}
          <div ref={mapColumnRef} className="min-w-0 self-stretch">
            <div className="lg:sticky lg:top-24 lg:h-[var(--map-height)]">
              <LocationMap tiles={tiles} />
            </div>
          </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
