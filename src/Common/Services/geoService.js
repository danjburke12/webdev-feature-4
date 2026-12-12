// Place lookup for the location search box. Free, keyless, CORS-enabled APIs:
//   - Zippopotam.us: zip code -> canonical city / state, and city -> its zip codes
//   - Open-Meteo geocoding (GeoNames data): neighborhood or city name -> coordinates
//   - Photon (OpenStreetMap data): the same, with typo tolerance
import { runCloudFunction } from "./newsService";

const ZIP_API = "https://api.zippopotam.us/us";
const GEOCODE_API = "https://geocoding-api.open-meteo.com/v1/search";

const MAX_RESULTS = 6;
// GeoNames feature codes: populated places only (PPL, PPLA2, PPLC, ...).
// PPLX is a section of a city, i.e. a neighborhood.
const isPopulatedPlace = (code) => code?.startsWith("PPL");
const NEIGHBORHOOD_CODE = "PPLX";

const STATE_CODES = {
  Alabama: "AL", Alaska: "AK", Arizona: "AZ", Arkansas: "AR", California: "CA",
  Colorado: "CO", Connecticut: "CT", Delaware: "DE", "District of Columbia": "DC",
  Florida: "FL", Georgia: "GA", Hawaii: "HI", Idaho: "ID", Illinois: "IL",
  Indiana: "IN", Iowa: "IA", Kansas: "KS", Kentucky: "KY", Louisiana: "LA",
  Maine: "ME", Maryland: "MD", Massachusetts: "MA", Michigan: "MI", Minnesota: "MN",
  Mississippi: "MS", Missouri: "MO", Montana: "MT", Nebraska: "NE", Nevada: "NV",
  "New Hampshire": "NH", "New Jersey": "NJ", "New Mexico": "NM", "New York": "NY",
  "North Carolina": "NC", "North Dakota": "ND", Ohio: "OH", Oklahoma: "OK",
  Oregon: "OR", Pennsylvania: "PA", "Rhode Island": "RI", "South Carolina": "SC",
  "South Dakota": "SD", Tennessee: "TN", Texas: "TX", Utah: "UT", Vermont: "VT",
  Virginia: "VA", Washington: "WA", "West Virginia": "WV", Wisconsin: "WI",
  Wyoming: "WY",
};

const zipCache = new Map();
const cityZipCache = new Map();

const isAbort = (error) => error?.name === "AbortError";

// Photon's public server sometimes never answers, so give up after a while.
const PHOTON_TIMEOUT_MS = 4000;
const photonSignal = (signal) => {
  const timeout = AbortSignal.timeout(PHOTON_TIMEOUT_MS);
  return signal ? AbortSignal.any([signal, timeout]) : timeout;
};

// Zippopotam's coordinates can be miles off (46556 lands south of Notre Dame),
// so pins use the postcode point from OpenStreetMap (Photon) when it has one.
// Resolves with { latitude, longitude }, or null when unavailable.
const postcodeCenters = new Map();
export const lookupZipCenter = async (zip, signal) => {
  if (postcodeCenters.has(zip)) return postcodeCenters.get(zip);
  try {
    const params = new URLSearchParams({ q: zip, limit: "5", lang: "en", bbox: US_BBOX });
    const response = await fetch(`${PHOTON_API}?${params}`, { signal: photonSignal(signal) });
    if (!response.ok) return null;
    const data = await response.json();
    const match = (data.features ?? []).find(
      (feature) =>
        feature.properties?.osm_value === "postcode" &&
        feature.properties?.name === zip &&
        feature.properties?.countrycode === "US"
    );
    const [longitude, latitude] = match?.geometry?.coordinates ?? [];
    const center = Number.isFinite(latitude) ? { latitude, longitude } : null;
    postcodeCenters.set(zip, center);
    return center;
  } catch (error) {
    if (isAbort(error)) throw error;
    return null; // not cached, so a later call can retry
  }
};

// Resolve a 5-digit zip to { zip, city, state, stateCode, latitude, longitude }.
// Resolves with null when the zip does not exist.
export const lookupZip = async (zip, signal) => {
  if (zipCache.has(zip)) return zipCache.get(zip);

  const response = await fetch(`${ZIP_API}/${zip}`, { signal });
  if (response.status === 404) {
    zipCache.set(zip, null);
    return null;
  }
  if (!response.ok) throw new Error("Zip code lookup failed.");

  const data = await response.json();
  const match = data.places?.[0];
  const center = match ? await lookupZipCenter(zip, signal) : null;
  const place = match
    ? {
        zip,
        city: match["place name"],
        state: match.state,
        stateCode: match["state abbreviation"],
        latitude: center?.latitude ?? Number(match.latitude),
        longitude: center?.longitude ?? Number(match.longitude),
        neighborhood: "",
      }
    : null;

  zipCache.set(zip, place);
  return place;
};

// All zip codes Zippopotam lists for a city: [{ zip, latitude, longitude }].
// Resolves with [] when the city is unknown or the lookup fails.
const zipsForCity = async (stateCode, city, signal) => {
  const key = `${stateCode}|${city}`.toLowerCase();
  if (cityZipCache.has(key)) return cityZipCache.get(key);

  try {
    const url = `${ZIP_API}/${stateCode.toLowerCase()}/${encodeURIComponent(city)}`;
    const response = await fetch(url, { signal });
    if (!response.ok) {
      if (response.status === 404) cityZipCache.set(key, []);
      return [];
    }
    const data = await response.json();
    const zips = (data.places ?? []).map((place) => ({
      zip: place["post code"],
      latitude: Number(place.latitude),
      longitude: Number(place.longitude),
    }));
    cityZipCache.set(key, zips);
    return zips;
  } catch (error) {
    if (isAbort(error)) throw error;
    return [];
  }
};

// GeoNames often has no zip for a place (never for neighborhoods), so pick the
// zip in the surrounding city whose center is closest to the place.
// `cityGroups` is tried in order; the first group with any zips is used, and
// a group of several cities (a NYC borough) pools their zips.
const nearestZip = async ({ stateCode, cityGroups, latitude, longitude }, signal) => {
  let zips = [];
  for (const cities of cityGroups) {
    const lists = await Promise.all(
      cities.map((city) => zipsForCity(stateCode, city, signal))
    );
    zips = lists.flat();
    if (zips.length > 0) break;
  }
  let best = null;
  let bestDistance = Infinity;
  for (const candidate of zips) {
    const distance =
      (candidate.latitude - latitude) ** 2 +
      (candidate.longitude - longitude) ** 2;
    if (distance < bestDistance) {
      best = candidate.zip;
      bestDistance = distance;
    }
  }
  return best;
};

// "City of Boston" / "Town of Hyde Park" -> "Boston" / "Hyde Park"
const plainCityName = (name = "") =>
  name.replace(/^(City|Town|Village|Borough) of /i, "");

// "San Francisco County" -> "San Francisco". Big cities that are their own
// county often have no city listed for their neighborhoods, only the county.
const cityFromCounty = (county = "") => county.replace(/ County$/i, "");

// New York City's zips are filed under each borough's postal cities, not
// under "New York" (which is Manhattan only). Keyed by borough and county name.
const QUEENS_POSTAL_CITIES = [
  "Astoria", "Long Island City", "Flushing", "Jamaica", "Forest Hills",
  "Jackson Heights", "Ridgewood", "Far Rockaway", "Queens Village",
];
const NYC_BOROUGH_CITIES = {
  manhattan: ["New York"],
  "new york": ["New York"],
  brooklyn: ["Brooklyn"],
  kings: ["Brooklyn"],
  bronx: ["Bronx"],
  "the bronx": ["Bronx"],
  "staten island": ["Staten Island"],
  richmond: ["Staten Island"],
  queens: QUEENS_POSTAL_CITIES,
};

// ---- Name search sources ----
// Each source resolves with candidates shaped like:
//   { name, isNeighborhood, parentCity, county, state, latitude, longitude, zip? }

// Open-Meteo (GeoNames): exact and prefix matches only.
const searchGeoNames = async (query, signal) => {
  const params = new URLSearchParams({
    name: query,
    count: "20",
    language: "en",
    countryCode: "US",
  });
  const response = await fetch(`${GEOCODE_API}?${params}`, { signal });
  if (!response.ok) throw new Error("Place search failed.");
  const data = await response.json();

  return (data.results ?? [])
    .filter((result) => isPopulatedPlace(result.feature_code))
    .map((result) => {
      const isNeighborhood = result.feature_code === NEIGHBORHOOD_CODE;
      return {
        name: result.name,
        isNeighborhood,
        // a neighborhood's surrounding city is in admin3 when GeoNames has it
        parentCity: isNeighborhood ? plainCityName(result.admin3) : result.name,
        county: cityFromCounty(result.admin2),
        state: result.admin1,
        latitude: result.latitude,
        longitude: result.longitude,
        zip: result.postcodes?.[0],
      };
    });
};

// Photon (OpenStreetMap): tolerates small typos and knows more neighborhoods.
// Its public server has no uptime guarantee, so it only adds to the results.
const PHOTON_API = "https://photon.komoot.io/api/";
const US_BBOX = "-179.2,18.9,-66.9,71.4";
const OSM_CITY_TYPES = new Set(["city", "town", "village", "hamlet"]);
// "neighbourhood" is OpenStreetMap's spelling
// A named square (Times Square, Dupont Circle) is searched for like a neighborhood.
const OSM_NEIGHBORHOOD_TYPES = new Set([
  "suburb", "quarter", "neighbourhood", "borough", "square",
]);

const searchPhoton = async (query, signal) => {
  const params = new URLSearchParams({ q: query, limit: "15", lang: "en", bbox: US_BBOX });
  ["locality", "district", "city", "other"].forEach((layer) =>
    params.append("layer", layer)
  );
  const response = await fetch(`${PHOTON_API}?${params}`, { signal: photonSignal(signal) });
  if (!response.ok) throw new Error("Place search failed.");
  const data = await response.json();

  return (data.features ?? [])
    .map(({ properties, geometry }) => properties.countrycode === "US" &&
      properties.osm_key === "place" && {
        name: properties.name,
        isNeighborhood: OSM_NEIGHBORHOOD_TYPES.has(properties.osm_value),
        isCity: OSM_CITY_TYPES.has(properties.osm_value),
        parentCity: properties.city ?? "",
        // in New York City the district is the borough
        county: properties.district ?? cityFromCounty(properties.county),
        state: properties.state,
        latitude: geometry.coordinates[1],
        longitude: geometry.coordinates[0],
        zip: properties.postcode?.match(/\b\d{5}\b/)?.[0],
      })
    .filter((place) => place && place.name && (place.isNeighborhood || place.isCity))
    .map((place) => ({
      ...place,
      parentCity: place.isNeighborhood ? place.parentCity : place.name,
    }));
};

// ---- Typo tolerance ----

const normalize = (text) => text.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();

// Number of single-character edits between two strings.
const editDistance = (a, b) => {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
    previous = current;
  }
  return previous[b.length];
};

// How far a place name is from what was typed; lower is closer. A name that
// starts with the query (still being typed) counts as an exact match.
const distanceFromQuery = (query, name) => {
  const typed = normalize(query);
  const candidate = normalize(name);
  if (candidate.startsWith(typed)) return 0;
  return editDistance(typed, candidate.slice(0, typed.length + 2));
};

// Ask the AI for the place names a misspelled search most likely meant
// ("deuponte circle" -> "Dupont Circle"). Resolves with [] when unavailable.
const suggestSpellings = async (query) => {
  try {
    const result = await runCloudFunction("suggestPlaceNames", { query });
    return Array.isArray(result?.names) ? result.names.slice(0, 2) : [];
  } catch {
    return [];
  }
};

// ---- Search ----

// Candidates from both sources for one query, closest names first, repeats removed.
const findCandidates = async (query, signal) => {
  const results = await Promise.allSettled([
    searchGeoNames(query, signal),
    searchPhoton(query, signal),
  ]);
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  if (results.every((result) => result.status === "rejected")) {
    throw new Error("Place search failed.");
  }

  const seen = new Map();
  // Alternate between the sources so one long list of small towns cannot
  // push the other source's best matches out of the top results.
  const lists = results.map((result) =>
    result.status === "fulfilled" ? result.value : []
  );
  const longest = Math.max(...lists.map((list) => list.length));
  const interleaved = Array.from({ length: longest }, (_, index) =>
    lists.map((list) => list[index])
  )
    .flat()
    .filter(Boolean);

  return interleaved
    .filter((place) => STATE_CODES[place.state])
    .map((place) => ({ ...place, distance: distanceFromQuery(query, place.name) }))
    // close enough to be what the user meant: about one typo per four letters
    .filter((place) => place.distance <= Math.max(1, Math.floor(query.length / 4)))
    .sort((a, b) => a.distance - b.distance)
    .filter((place) => {
      // the same place reported by both sources lands within a few miles
      const key = [
        normalize(place.name),
        place.state,
        Math.round(place.latitude * 10),
        Math.round(place.longitude * 10),
      ].join("|");
      const first = seen.get(key);
      if (!first) {
        seen.set(key, place);
        return true;
      }
      // each source knows things the other does not (zip, surrounding city)
      first.zip ??= place.zip;
      first.parentCity ||= place.parentCity;
      first.county ||= place.county;
      first.isNeighborhood ||= place.isNeighborhood;
      return false;
    })
    .slice(0, MAX_RESULTS);
};

// Turn a candidate into a saved-location shape, working out its zip code.
const resolvePlace = async (candidate, signal) => {
  const stateCode = STATE_CODES[candidate.state];
  const borough =
    stateCode === "NY" &&
    (!candidate.parentCity || candidate.parentCity === "New York") &&
    NYC_BOROUGH_CITIES[candidate.county?.toLowerCase()];
  // the surrounding city, for finding the nearest zip; DC is a single city
  const parentCity =
    (borough ? borough[0] : candidate.parentCity) ||
    (stateCode === "DC" ? "Washington" : candidate.county || candidate.name);
  // places to look for zips, most specific first
  const cityGroups = [
    borough || [parentCity],
    candidate.county && [candidate.county],
    [candidate.name],
  ].filter(Boolean);

  // Neither source reliably has a zip (never for neighborhoods), so fall back
  // to the zip in the surrounding city that is closest to the place.
  const zip =
    candidate.zip ??
    (await nearestZip(
      {
        stateCode,
        cityGroups,
        latitude: candidate.latitude,
        longitude: candidate.longitude,
      },
      signal
    ));
  if (!zip) return null;

  // Prefer the postal city/state for the zip. A failed lookup keeps the
  // search result's own names instead of dropping it.
  const canonical = await lookupZip(zip, signal).catch((error) => {
    if (isAbort(error)) throw error;
    return null;
  });
  const city = canonical?.city ?? parentCity;

  return {
    zip,
    city,
    state: canonical?.state ?? candidate.state,
    stateCode: canonical?.stateCode ?? stateCode,
    // keep the searched name when it is a neighborhood, or a small place whose
    // mail goes through a differently named town
    neighborhood:
      candidate.name !== city &&
      (candidate.isNeighborhood ||
        !(city.includes(candidate.name) || candidate.name.includes(city)))
        ? candidate.name
        : "",
    // Zip-level coordinates for the shared location row.
    latitude: canonical?.latitude ?? candidate.latitude,
    longitude: canonical?.longitude ?? candidate.longitude,
  };
};

// Search neighborhoods and cities by name. Each result carries the zip it maps
// to. Small typos are matched directly; when nothing matches, the AI is asked
// what the query was meant to be and those names are searched instead.
export const searchByName = async (query, signal) => {
  let candidates = await findCandidates(query, signal);

  if (candidates.length === 0 && query.length >= 5) {
    const spellings = await suggestSpellings(query);
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    const retries = await Promise.all(
      spellings.map((name) => findCandidates(name, signal).catch(() => []))
    );
    candidates = retries.flat().slice(0, MAX_RESULTS);
  }

  const places = await Promise.all(
    candidates.map((candidate) => resolvePlace(candidate, signal))
  );

  // Drop misses and duplicates (same zip + neighborhood).
  const seen = new Set();
  return places.filter((place) => {
    if (!place) return false;
    const key = `${place.zip}|${place.neighborhood}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

// "Wicker Park, Chicago, IL 60622" / "Chicago, IL 60622"
export const formatPlace = ({ neighborhood, city, state, stateCode, zip }) =>
  [neighborhood, city, `${stateCode || state} ${zip}`.trim()]
    .filter(Boolean)
    .join(", ");
