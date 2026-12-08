import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useOutletContext } from "react-router";
import {
  getFeaturedLocations,
  getSavedLocations,
  placeFromEntry,
} from "../../Common/Services/locationService";
import { lookupZipCenter } from "../../Common/Services/geoService";
import { getDailyBrief } from "../../Common/Services/briefService";
import { getNewsForLocation } from "../../Common/Services/newsService";
import { getWeatherForLocations } from "../../Common/Services/weatherService";
import { Button } from "@/Components/ui/button";
import DailyBrief from "./DailyBrief";
import LocationMap from "./LocationMap";
import LocationTile from "./LocationTile";

const NAV_HEIGHT = 112; // px the floating nav covers at the top of the window
const MAP_MARGIN = 24; // px kept clear below the map

// Home: the daily brief for the featured locations, then one tile per saved
// location with its weather and local news. Featured locations come first.
const Home = () => {
  const [tiles, setTiles] = useState([]); // [{ id, place, weather, isFeatured }]
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const mapColumnRef = useRef(null);
  const { setRefresh } = useOutletContext(); // puts the Refresh button in the nav

  // Ask the server for fresh news for every location, then a new brief written
  // from it, then have the tiles and the brief reload.
  const refreshNews = useCallback(async () => {
    setRefreshing(true);
    await Promise.allSettled(
      tiles.map((tile) => getNewsForLocation(tile.place, { refresh: true }))
    );
    if (tiles.some((tile) => tile.isFeatured)) {
      await getDailyBrief({ refresh: true }).catch(() => null);
    }
    setRefreshKey((key) => key + 1);
    setRefreshing(false);
  }, [tiles]);

  // The Refresh button lives in the nav (Layout); hand it the action and state
  useEffect(() => {
    if (tiles.length === 0) return;
    setRefresh({ run: refreshNews, busy: refreshing });
    return () => setRefresh(null);
  }, [tiles, refreshNews, refreshing, setRefresh]);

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

  // Show the tiles as soon as the saved locations arrive. Weather and better pin
  // positions come from outside services, so they are filled in afterward and a
  // slow one never holds up the page.
  useEffect(() => {
    let ignore = false;
    const updateTile = (id, changes) =>
      setTiles((prev) =>
        prev.map((tile) => (tile.id === id ? { ...tile, ...changes(tile) } : tile))
      );

    const load = async () => {
      const savedLocations = await getSavedLocations();
      if (ignore) return;
      const featuredIds = new Set(getFeaturedLocations(savedLocations).map((e) => e.id));
      const initial = savedLocations
        .map((entry) => ({
          id: entry.id,
          place: placeFromEntry(entry),
          weather: undefined, // undefined while loading, null when unavailable
          isFeatured: featuredIds.has(entry.id),
        }))
        // featured first; the sort is stable, so list order is kept within each group
        .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
      setTiles(initial);

      getWeatherForLocations(savedLocations)
        .catch(() => [])
        .then((reports) => {
          if (ignore) return;
          initial.forEach(({ id }) =>
            updateTile(id, () => ({
              weather: reports.find((report) => report.id === id) ?? null,
            }))
          );
        });

      // Stored zip coordinates can be miles off; move zip-only pins to the
      // postcode center. Failures keep the stored point.
      initial
        .filter(({ place }) => !place.neighborhood)
        .forEach(async ({ id, place }) => {
          const center = await lookupZipCenter(place.zip).catch(() => null);
          if (center && !ignore) {
            updateTile(id, (tile) => ({ place: { ...tile.place, ...center } }));
          }
        });
    };

    load()
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  if (loading) return <p className="text-lg font-bold">Loading your locations...</p>;

  const featured = tiles.filter((tile) => tile.isFeatured);
  // the basic (non-AI) brief quotes the weather, so wait for it to settle
  const briefReady = featured.length > 0 && featured.every((tile) => tile.weather !== undefined);

  return (
    <div className="flex flex-col gap-9">
      <h1 className="loud-title mt-3 -mb-3 text-4xl sm:text-6xl">Home</h1>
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
        // brief across the top; below it the map takes the left quarter and the
        // location tiles the right three quarters (the map comes after the tiles
        // on small screens), starting level with the tiles
        <div className="flex flex-col gap-9">
          {briefReady && <DailyBrief tiles={featured} refreshKey={refreshKey} />}
          <div className="grid items-start gap-9 lg:grid-cols-4">
          <ul className="flex min-w-0 flex-col gap-9 lg:order-2 lg:col-span-3">
            {tiles.map((tile, index) => (
              <li key={tile.id}>
                <LocationTile
                  place={tile.place}
                  weather={tile.weather}
                  isFeatured={tile.isFeatured}
                  refreshKey={refreshKey}
                  index={index}
                />
              </li>
            ))}
          </ul>
          {/* sticks below the nav and fills the rest of the window height */}
          <div ref={mapColumnRef} className="min-w-0 self-stretch lg:order-1">
            <div className="lg:sticky lg:top-28 lg:h-[var(--map-height)]">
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
