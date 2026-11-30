import { useEffect, useRef, useState } from "react";
import {
  formatPlace,
  lookupZip,
  searchByName,
} from "../../Common/Services/geoService";
import { searchKnownZips } from "../../Common/Services/locationService";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import { cn } from "@/lib/utils";

const DEBOUNCE_MS = 350;
const MIN_CHARS = 3;

// Zip input: exact lookup at 5 digits, otherwise prefix-match zips we already store.
// Text input: neighborhood / city name search.
const findPlaces = async (query, signal) => {
  if (/^\d+$/.test(query)) {
    if (query.length > 5) return [];
    if (query.length === 5) {
      const place = await lookupZip(query, signal);
      return place ? [place] : [];
    }
    return searchKnownZips(query);
  }
  return searchByName(query, signal);
};

// Search box with autocomplete. Calls onSelect(place) when an option is picked.
const LocationSearch = ({ onSelect, disabled }) => {
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [status, setStatus] = useState(""); // hint / loading / empty / error text
  const [open, setOpen] = useState(false);

  const timerRef = useRef(null);
  const abortRef = useRef(null);

  const cancelPending = () => {
    clearTimeout(timerRef.current);
    abortRef.current?.abort();
  };

  // stop any in-flight search when the component unmounts
  useEffect(() => cancelPending, []);

  const runSearch = async (text) => {
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus("Searching...");

    try {
      const places = await findPlaces(text, controller.signal);
      if (controller.signal.aborted) return;

      setOptions(places);
      setActiveIndex(places.length > 0 ? 0 : -1);
      setOpen(places.length > 0);

      if (places.length > 0) setStatus("");
      else if (/^\d{1,4}$/.test(text)) setStatus("Enter all 5 digits of the zip code.");
      else setStatus("No matching locations found.");
    } catch (error) {
      if (error.name === "AbortError") return;
      setOptions([]);
      setOpen(false);
      setStatus("Location search is unavailable right now. Try again shortly.");
    }
  };

  const onChange = (e) => {
    const text = e.target.value;
    setQuery(text);
    cancelPending();

    const trimmed = text.trim();
    if (trimmed.length < MIN_CHARS) {
      setOptions([]);
      setOpen(false);
      setStatus("");
      return;
    }
    timerRef.current = setTimeout(() => runSearch(trimmed), DEBOUNCE_MS);
  };

  const choose = (place) => {
    cancelPending();
    setQuery("");
    setOptions([]);
    setOpen(false);
    setStatus("");
    onSelect(place);
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!open || options.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((index) => (index + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((index) => (index - 1 + options.length) % options.length);
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      choose(options[activeIndex]);
    }
  };

  return (
    <div className="location-search relative flex flex-col gap-1.5">
      <Label htmlFor="location-search-input">
        Search by zip code, neighborhood, or city
      </Label>
      <Input
        type="text"
        id="location-search-input"
        role="combobox"
        aria-expanded={open}
        aria-controls="location-search-options"
        aria-autocomplete="list"
        aria-activedescendant={
          open && activeIndex >= 0 ? `location-option-${activeIndex}` : undefined
        }
        autoComplete="off"
        placeholder="e.g. 60622 or Wicker Park"
        value={query}
        onChange={onChange}
        onKeyDown={onKeyDown}
        onFocus={() => setOpen(options.length > 0)}
        onBlur={() => setOpen(false)}
        disabled={disabled}
      />

      {open && (
        <ul
          id="location-search-options"
          role="listbox"
          className="location-search-options absolute top-full right-0 left-0 z-20 -mt-5 overflow-hidden rounded-md border-2 border-foreground bg-card text-card-foreground shadow-[4px_4px_0_var(--foreground)]"
        >
          {options.map((place, index) => (
            <li
              key={`${place.zip}-${place.neighborhood}`}
              id={`location-option-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              className={cn(
                "cursor-pointer px-3.5 py-2 font-semibold",
                index === activeIndex && "active bg-accent text-accent-foreground"
              )}
              // mousedown fires before the input's blur closes the list
              onMouseDown={(e) => {
                e.preventDefault();
                choose(place);
              }}
              onMouseEnter={() => setActiveIndex(index)}
            >
              {formatPlace(place)}
            </li>
          ))}
        </ul>
      )}

      <p
        role="status"
        className="location-search-status min-h-5 text-sm font-semibold text-muted-foreground"
      >
        {status}
      </p>
    </div>
  );
};

export default LocationSearch;
