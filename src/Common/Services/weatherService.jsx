import Parse from "parse";

// setup object
const WeatherReport = Parse.Object.extend("weatherReport");
const City = Parse.Object.extend("city");
export const createWeatherReport = (
  cityId,
  high,
  low,
  current,
  conditions,
  neighborhood
) => {
  const report = new WeatherReport();
  const cityPointer = City.createWithoutData(cityId);

  // supply each weather data element
  report.set("city", cityPointer);
  report.set("high", high);
  report.set("low", low);
  report.set("current", current);
  report.set("conditions", conditions);
  report.set("neighborhood", neighborhood);

  return report.save();
};

// use weather reports via their Back4App id
export const getWeatherReportById = (id) => {
  const query = new Parse.Query(WeatherReport);
  query.include("city");
  return query.get(id);
};

export const getAllWeatherReports = () => {
  const query = new Parse.Query(WeatherReport);
  query.include("city");
  return query.find();
};

export const removeWeatherReport = (id) => {
  const query = new Parse.Query(WeatherReport);

  return query.get(id).then((report) => {
    return report.destroy();
  });
};

// ---- Live weather for a user's saved locations ----
// Open-Meteo: free, keyless, CORS-enabled. Takes coordinates, returns current
// conditions plus today's high / low.
const FORECAST_API = "https://api.open-meteo.com/v1/forecast";

// WMO weather codes (what Open-Meteo returns) -> plain-language conditions.
const CONDITIONS = {
  0: "Clear",
  1: "Mostly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Freezing fog",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Heavy drizzle",
  56: "Freezing drizzle",
  57: "Freezing drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  66: "Freezing rain",
  67: "Freezing rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Light showers",
  81: "Showers",
  82: "Heavy showers",
  85: "Snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with hail",
  99: "Thunderstorm with hail",
};

// Current weather for each saved location (rows from getSavedLocations).
// Resolves with one plain object per location that has coordinates:
//   { id, zip, neighborhood, city, stateCode, current, high, low, conditions, code, isDay }
export const getWeatherForLocations = async (savedLocations) => {
  const places = savedLocations
    .map((entry) => {
      const location = entry.get("location");
      const geo = location?.get("geo");
      return {
        id: entry.id,
        zip: entry.get("zip"),
        neighborhood: entry.get("neighborhood") ?? "",
        city: location?.get("city") ?? "",
        stateCode: location?.get("stateCode") ?? "",
        latitude: geo?.latitude,
        longitude: geo?.longitude,
      };
    })
    .filter(
      (place) =>
        Number.isFinite(place.latitude) && Number.isFinite(place.longitude)
    );

  if (places.length === 0) return [];

  const params = new URLSearchParams({
    latitude: places.map((place) => place.latitude).join(","),
    longitude: places.map((place) => place.longitude).join(","),
    current: "temperature_2m,weather_code,is_day",
    daily: "temperature_2m_max,temperature_2m_min",
    temperature_unit: "fahrenheit",
    timezone: "auto",
    forecast_days: "1",
  });

  const response = await fetch(`${FORECAST_API}?${params}`, {
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Weather is unavailable right now. Try again shortly.");

  // one location comes back as an object, several as an array
  const data = await response.json();
  const forecasts = Array.isArray(data) ? data : [data];

  return places.map((place, index) => {
    const forecast = forecasts[index];
    const code = forecast?.current?.weather_code;
    return {
      id: place.id,
      zip: place.zip,
      neighborhood: place.neighborhood,
      city: place.city,
      stateCode: place.stateCode,
      current: Math.round(forecast?.current?.temperature_2m),
      high: Math.round(forecast?.daily?.temperature_2m_max?.[0]),
      low: Math.round(forecast?.daily?.temperature_2m_min?.[0]),
      conditions: CONDITIONS[code] ?? "Unknown",
      code,
      isDay: forecast?.current?.is_day !== 0,
    };
  });
};
