import { useState } from "react";
import { formatPlace } from "../../Common/Services/geoService";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { ConfirmDialog } from "@/Components/ui/confirm-dialog";

// The user's saved locations. One is the primary (used for the daily brief);
// the others can be made primary or removed. Both actions ask for confirmation.
const LocationList = ({
  savedLocations,
  primaryId,
  onMakePrimary,
  onRemove,
  disabled,
}) => {
  // the action waiting on the confirmation dialog: { action, entry, label }
  const [pending, setPending] = useState(null);

  const onConfirm = () => {
    if (pending.action === "remove") onRemove(pending.entry);
    else onMakePrimary(pending.entry);
    setPending(null);
  };
  if (savedLocations.length === 0) {
    return (
      <p className="text-lg font-bold">
        No saved locations yet. Search above to add one.
      </p>
    );
  }

  return (
    <>
    <ul className="flex flex-col gap-4">
      {savedLocations.map((entry) => {
        const location = entry.get("location");
        const label = formatPlace({
          neighborhood: entry.get("neighborhood"),
          city: location?.get("city"),
          state: location?.get("state"),
          stateCode: location?.get("stateCode"),
          zip: entry.get("zip"),
        });

        return (
          <li
            key={entry.id}
            className="rise flex flex-wrap items-center justify-between gap-3 rounded-md border-2 border-foreground bg-card px-4 py-3 font-bold text-card-foreground shadow-[4px_4px_0_var(--accent)]"
          >
            <span className="flex min-w-0 flex-wrap items-center gap-2">
              {label}
              {entry.id === primaryId && <Badge>Primary</Badge>}
            </span>
            <span className="flex flex-wrap gap-3">
              {entry.id !== primaryId && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPending({ action: "primary", entry, label })}
                  disabled={disabled}
                  aria-label={`Make ${label} your primary location`}
                >
                  Make primary
                </Button>
              )}
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setPending({ action: "remove", entry, label })}
              disabled={disabled}
              aria-label={`Remove ${label}`}
            >
              Remove
            </Button>
            </span>
          </li>
        );
      })}
    </ul>

    <ConfirmDialog
      open={pending !== null}
      title={
        pending?.action === "remove" ? "Remove this location?" : "Change primary location?"
      }
      description={
        pending?.action === "remove"
          ? `${pending.label} will be removed from your saved locations.`
          : `${pending?.label} will become your primary location and be used for your daily brief.`
      }
      confirmLabel={pending?.action === "remove" ? "Remove" : "Make primary"}
      destructive={pending?.action === "remove"}
      onConfirm={onConfirm}
      onCancel={() => setPending(null)}
    />
    </>
  );
};

export default LocationList;
