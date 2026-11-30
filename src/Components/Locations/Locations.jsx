import { useEffect, useState } from "react";
import {
  MAX_SAVED_LOCATIONS,
  addSavedLocation,
  getPrimaryLocation,
  getSavedLocations,
  removeSavedLocation,
  setPrimaryLocation,
} from "../../Common/Services/locationService";
import LocationSearch from "./LocationSearch";
import LocationList from "./LocationList";
import { Badge } from "@/Components/ui/badge";
import { Card } from "@/Components/ui/card";

// Page where a user manages the zip codes saved to their account.
const Locations = () => {
  const [savedLocations, setSavedLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getSavedLocations()
      .then((entries) => setSavedLocations(entries))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const isFull = savedLocations.length >= MAX_SAVED_LOCATIONS;

  const onAdd = async (place) => {
    setError("");
    setSaving(true);
    try {
      await addSavedLocation(place);
      // re-read so the new entry includes its location row
      setSavedLocations(await getSavedLocations());
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const onRemove = async (entry) => {
    setError("");
    setSaving(true);
    try {
      await removeSavedLocation(entry);
      setSavedLocations((prev) => prev.filter((item) => item.id !== entry.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const onMakePrimary = async (entry) => {
    setError("");
    setSaving(true);
    try {
      await setPrimaryLocation(savedLocations, entry);
      setSavedLocations((prev) => [...prev]); // flags changed in place; re-render
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-lg font-bold">Loading your locations...</p>;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="loud-title text-4xl sm:text-6xl">Locations</h1>
        <Badge className="text-sm tabular-nums">
          {savedLocations.length} of {MAX_SAVED_LOCATIONS} saved
        </Badge>
      </div>

      {isFull ? (
        <p className="text-lg font-bold">
          You have reached the limit. Remove a location to add another.
        </p>
      ) : (
        <Card className="rise z-10">
          <LocationSearch onSelect={onAdd} disabled={saving} />
        </Card>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-md border-2 border-foreground bg-destructive px-3 py-2 font-bold text-destructive-foreground"
        >
          {error}
        </p>
      )}

      <LocationList
        savedLocations={savedLocations}
        primaryId={getPrimaryLocation(savedLocations)?.id}
        onMakePrimary={onMakePrimary}
        onRemove={onRemove}
        disabled={saving}
      />
    </div>
  );
};

export default Locations;
