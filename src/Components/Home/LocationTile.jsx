import { createElement } from "react";
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudHail,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudRainWind,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from "lucide-react";
import { Badge } from "@/Components/ui/badge";
import { Card, CardDescription, CardTag, CardTitle } from "@/Components/ui/card";
import LocationNews from "./LocationNews";

// Icon for a WMO weather code (see CONDITIONS in weatherService).
const WeatherIcon = ({ code, isDay, ...props }) =>
  createElement(pickIcon(code, isDay), props);

const pickIcon = (code, isDay) => {
  if (code === 0 || code === 1) return isDay ? Sun : Moon;
  if (code === 2) return isDay ? CloudSun : CloudMoon;
  if (code === 3) return Cloud;
  if (code === 45 || code === 48) return CloudFog;
  if (code >= 51 && code <= 55) return CloudDrizzle;
  if (code === 56 || code === 57 || code === 66 || code === 67) return CloudHail;
  if (code >= 61 && code <= 65) return CloudRain;
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return CloudSnow;
  if (code >= 80 && code <= 82) return CloudRainWind;
  if (code >= 95) return CloudLightning;
  return Cloud;
};

// One row per saved location: its weather on the left, a scrollable list of
// local news on the right (stacked on small screens).
const LocationTile = ({ place, weather, isFeatured, index, refreshKey }) => {
  const cityLine = [place.city, place.stateCode].filter(Boolean).join(", ");
  const label = place.neighborhood || place.city || place.zip;

  return (
    <Card
      tone={index % 2 ? "secondary" : "accent"}
      className="rise grid gap-6 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]"
      style={{ "--i": index }}
    >
      <div className="flex min-w-0 flex-col gap-4">
        {/* accent tag: the neighborhood, or the city when none was saved */}
        <CardTag>{label}</CardTag>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <CardTitle className="text-3xl tabular-nums">{place.zip}</CardTitle>
            {cityLine && <CardDescription>{cityLine}</CardDescription>}
            {isFeatured && <Badge className="mt-1">Featured</Badge>}
          </div>
          {weather && (
            <p className="loud-number shrink-0 text-6xl tabular-nums">
              <span className="sr-only">Current: </span>
              {weather.current}°
            </p>
          )}
        </div>

        {weather ? (
          <>
            <p className="flex items-center gap-2 text-lg font-bold">
              <WeatherIcon
                code={weather.code}
                isDay={weather.isDay}
                className="size-7 shrink-0"
                strokeWidth={2.25}
                aria-hidden="true"
              />
              {weather.conditions}
            </p>
            <dl className="mt-auto grid grid-cols-2 gap-3 tabular-nums">
              <div className="border-2 border-foreground bg-accent px-3 py-2 text-accent-foreground">
                <dt className="text-xs font-bold tracking-widest uppercase">High</dt>
                <dd className="text-xl font-bold">{weather.high}°</dd>
              </div>
              <div className="border-2 border-foreground px-3 py-2">
                <dt className="text-xs font-bold tracking-widest uppercase">Low</dt>
                <dd className="text-xl font-bold">{weather.low}°</dd>
              </div>
            </dl>
          </>
        ) : (
          <p className="text-sm font-bold">
            {weather === undefined ? "Fetching weather..." : "Weather is unavailable right now."}
          </p>
        )}
      </div>

      <LocationNews place={place} label={label} refreshKey={refreshKey} />
    </Card>
  );
};

export default LocationTile;
