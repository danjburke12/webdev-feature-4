import { useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { formatPlace } from "../../Common/Services/geoService";
import { Button } from "@/Components/ui/button";
import { Switch } from "@/Components/ui/switch";
import { ConfirmDialog } from "@/Components/ui/confirm-dialog";
import { cn } from "@/lib/utils";

const labelOf = (entry) => {
  const location = entry.get("location");
  return formatPlace({
    neighborhood: entry.get("neighborhood"),
    city: location?.get("city"),
    state: location?.get("state"),
    stateCode: location?.get("stateCode"),
    zip: entry.get("zip"),
  });
};

// One saved location: a drag handle, its name, a Featured switch, and a Remove button.
const LocationRow = ({ entry, label, isFeatured, lockFeatured, onToggleFeatured, onRemove, disabled }) => {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: entry.id, disabled });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-md border-2 border-foreground bg-card px-4 py-3 font-bold text-card-foreground shadow-[4px_4px_0_var(--accent)]",
        isDragging && "relative z-10 shadow-[6px_6px_0_var(--foreground)]"
      )}
    >
      <span className="flex min-w-0 flex-wrap items-center gap-2">
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          disabled={disabled}
          aria-label={`Reorder ${label}. Press space, then use the arrow keys to move it.`}
          className="-ml-2 flex size-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-4 focus-visible:ring-ring active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-60"
        >
          <GripVertical aria-hidden="true" className="size-5" />
        </button>
        {label}
      </span>
      <span className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          Featured
          <Switch
            checked={isFeatured}
            disabled={disabled || lockFeatured}
            onCheckedChange={onToggleFeatured}
            aria-label={`Feature ${label} in your daily brief`}
          />
        </label>
      <Button
        type="button"
        variant="destructive"
        size="sm"
        onClick={onRemove}
        disabled={disabled}
        aria-label={`Remove ${label}`}
      >
        Remove
      </Button>
      </span>
    </li>
  );
};

// The user's saved locations, in the order they are shown. Drag the handle
// (or use the keyboard) to reorder; onReorder gets the new array of entries.
// Removing asks for confirmation.
const LocationList = ({
  savedLocations,
  featuredIds,
  maxFeatured,
  onToggleFeatured,
  onReorder,
  onRemove,
  disabled,
}) => {
  const [pending, setPending] = useState(null); // entry waiting on the dialog
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    const from = savedLocations.findIndex((entry) => entry.id === active.id);
    const to = savedLocations.findIndex((entry) => entry.id === over.id);
    onReorder(arrayMove(savedLocations, from, to));
  };

  if (savedLocations.length === 0) {
    return (
      <p className="text-lg font-bold">No saved locations yet. Search above to add one.</p>
    );
  }

  return (
    <>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext
          items={savedLocations.map((entry) => entry.id)}
          strategy={verticalListSortingStrategy}
        >
          <ul className="flex flex-col gap-4">
            {savedLocations.map((entry) => (
              <LocationRow
                key={entry.id}
                entry={entry}
                label={labelOf(entry)}
                isFeatured={featuredIds.has(entry.id)}
                // a location that is off needs a free slot to be turned on
                lockFeatured={!featuredIds.has(entry.id) && featuredIds.size >= maxFeatured}
                onToggleFeatured={(value) => onToggleFeatured(entry, value)}
                onRemove={() => setPending(entry)}
                disabled={disabled}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>

      <ConfirmDialog
        open={pending !== null}
        title="Remove this location?"
        description={`${pending ? labelOf(pending) : ""} will be removed from your saved locations.`}
        confirmLabel="Remove"
        destructive
        onConfirm={() => {
          onRemove(pending);
          setPending(null);
        }}
        onCancel={() => setPending(null)}
      />
    </>
  );
};

export default LocationList;
