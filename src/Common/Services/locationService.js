import Parse from "parse";

// "location": one shared row per zip code, created the first time any user saves it.
//   zip (String), city (String), state (String), stateCode (String), geo (GeoPoint)
// "userLocation": one row per zip a user has saved (private to that user).
//   user (Pointer<_User>), location (Pointer<location>), zip (String), neighborhood (String),
//   isFeatured (Boolean) covered by the daily brief; position (Number) display order.
//   Older rows may carry isPrimary (Boolean) instead; it counts as featured.
const Location = Parse.Object.extend("location");
const UserLocation = Parse.Object.extend("userLocation");

export const MAX_SAVED_LOCATIONS = 10;
export const MAX_FEATURED_LOCATIONS = 5;

const requireUser = () => {
  const user = Parse.User.current();
  if (!user) throw new Error("You must be logged in to manage locations.");
  return user;
};

// Return the shared row for a zip, adding it to the table if it is new.
const findOrCreateLocation = async ({
  zip,
  city,
  state,
  stateCode,
  latitude,
  longitude,
}) => {
  const existing = await new Parse.Query(Location).equalTo("zip", zip).first();
  if (existing) return existing;

  const location = new Location();
  location.set("zip", zip);
  location.set("city", city);
  location.set("state", state);
  location.set("stateCode", stateCode);
  if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
    location.set("geo", new Parse.GeoPoint(latitude, longitude));
  }

  // Shared reference data: everyone can read it, clients cannot edit it.
  const acl = new Parse.ACL();
  acl.setPublicReadAccess(true);
  location.setACL(acl);

  return location.save();
};

// Saved locations in the user's chosen order. Rows never reordered (no position
// yet) go last, oldest first.
const byPosition = (a, b) =>
  (a.get("position") ?? Infinity) - (b.get("position") ?? Infinity) ||
  a.createdAt - b.createdAt;

// The current user's saved locations, in their chosen order.
export const getSavedLocations = async () => {
  const query = new Parse.Query(UserLocation);
  query.equalTo("user", requireUser());
  query.include("location");
  query.ascending("createdAt");
  query.limit(MAX_SAVED_LOCATIONS);
  return (await query.find()).sort(byPosition);
};

// Save a place (from the search box) to the current user's list.
export const addSavedLocation = async (place) => {
  const user = requireUser();

  const saved = await getSavedLocations();
  if (saved.length >= MAX_SAVED_LOCATIONS) {
    throw new Error(
      `You can save up to ${MAX_SAVED_LOCATIONS} locations. Remove one to add another.`
    );
  }
  if (saved.some((entry) => entry.get("zip") === place.zip)) {
    throw new Error(`${place.zip} is already in your locations.`);
  }

  const location = await findOrCreateLocation(place);

  const entry = new UserLocation();
  entry.set("user", user);
  entry.set("location", location);
  entry.set("zip", place.zip);
  entry.set("neighborhood", place.neighborhood ?? "");
  entry.set("position", saved.length); // last in the list
  entry.setACL(new Parse.ACL(user)); // only the owner can read or remove it

  return entry.save();
};

export const removeSavedLocation = (entry) => entry.destroy();

// A row's featured flag; undefined until the user first changes a switch.
// Rows from before the rename carry isPrimary instead.
const flagOf = (entry) => entry.get("isFeatured") ?? entry.get("isPrimary");

// The locations the daily brief covers, in list order. Until the user has
// touched a switch, only the first listed location is featured. After that
// the switches are followed exactly, so none can be featured (no brief).
export const getFeaturedLocations = (savedLocations) => {
  if (!savedLocations.some((entry) => flagOf(entry) !== undefined)) {
    return savedLocations.slice(0, 1);
  }
  return savedLocations.filter((entry) => !!flagOf(entry)).slice(0, MAX_FEATURED_LOCATIONS);
};

// Turn featuring on or off for one saved location. The first change also
// writes the default for the others, so the choice is explicit from then on.
export const setFeatured = async (savedLocations, entry, featured) => {
  const current = new Set(getFeaturedLocations(savedLocations).map((item) => item.id));
  if (featured && !current.has(entry.id) && current.size >= MAX_FEATURED_LOCATIONS) {
    throw new Error(`You can feature up to ${MAX_FEATURED_LOCATIONS} locations.`);
  }

  const changed = savedLocations.filter((item) => {
    const want = item.id === entry.id ? featured : current.has(item.id);
    if (item.get("isFeatured") === want) return false;
    item.set("isFeatured", want);
    return true;
  });
  await Parse.Object.saveAll(changed);
};

// Save a new order (an array of entries) by numbering each entry's position.
export const saveLocationOrder = (orderedEntries) => {
  const changed = orderedEntries.filter((entry, index) => {
    if (entry.get("position") === index) return false;
    entry.set("position", index);
    return true;
  });
  return Parse.Object.saveAll(changed);
};

// Plain details of a saved location, for the news and weather services.
export const placeFromEntry = (entry) => {
  const location = entry.get("location");
  const geo = location?.get("geo");
  return {
    latitude: geo?.latitude,
    longitude: geo?.longitude,
    zip: entry.get("zip"),
    neighborhood: entry.get("neighborhood") ?? "",
    city: location?.get("city") ?? "",
    state: location?.get("state") ?? "",
    stateCode: location?.get("stateCode") ?? "",
  };
};

// Zips already in the location table that start with the given digits.
export const searchKnownZips = async (prefix) => {
  const query = new Parse.Query(Location);
  query.startsWith("zip", prefix);
  query.ascending("zip");
  query.limit(6);
  const rows = await query.find();

  return rows.map((row) => ({
    zip: row.get("zip"),
    city: row.get("city"),
    state: row.get("state"),
    stateCode: row.get("stateCode"),
    latitude: row.get("geo")?.latitude,
    longitude: row.get("geo")?.longitude,
    neighborhood: "",
  }));
};
