import Parse from "parse";

// "location": one shared row per zip code, created the first time any user saves it.
//   zip (String), city (String), state (String), stateCode (String), geo (GeoPoint)
// "userLocation": one row per zip a user has saved (private to that user).
//   user (Pointer<_User>), location (Pointer<location>), zip (String), neighborhood (String),
//   isPrimary (Boolean)
const Location = Parse.Object.extend("location");
const UserLocation = Parse.Object.extend("userLocation");

export const MAX_SAVED_LOCATIONS = 10;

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

// The current user's saved locations, oldest first.
export const getSavedLocations = () => {
  const query = new Parse.Query(UserLocation);
  query.equalTo("user", requireUser());
  query.include("location");
  query.ascending("createdAt");
  query.limit(MAX_SAVED_LOCATIONS);
  return query.find();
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
  entry.setACL(new Parse.ACL(user)); // only the owner can read or remove it

  return entry.save();
};

export const removeSavedLocation = (entry) => entry.destroy();

// The user's primary location: the one they flagged, otherwise the first one saved.
export const getPrimaryLocation = (savedLocations) =>
  savedLocations.find((entry) => entry.get("isPrimary")) ?? savedLocations[0] ?? null;

// Flag one saved location as primary and clear the flag on the rest.
export const setPrimaryLocation = (savedLocations, primary) => {
  const changed = savedLocations.filter((entry) => {
    const shouldBePrimary = entry.id === primary.id;
    if (!!entry.get("isPrimary") === shouldBePrimary) return false;
    entry.set("isPrimary", shouldBePrimary);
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
