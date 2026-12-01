import { useEffect, useState } from "react";
import { getNewsForLocation } from "../../Common/Services/newsService";

const formatDate = (isoDate) =>
  isoDate
    ? new Date(isoDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })
    : "";

// Scrollable list of local headlines for one saved place.
// `refreshKey` changes after Home refreshes the news; the old stories stay
// on screen until the new ones arrive.
const LocationNews = ({ place, label, refreshKey = 0 }) => {
  const [stories, setStories] = useState(null); // null while loading
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    getNewsForLocation(place)
      .then((result) => {
        if (!ignore) {
          setStories(result);
          setError("");
        }
      })
      .catch(() => {
        if (!ignore) setError("Local news is unavailable right now.");
      });
    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place.zip, place.neighborhood, refreshKey]);

  return (
    <section className="flex min-w-0 flex-col gap-2">
      <h3 className="text-xs font-bold tracking-widest uppercase">Local news</h3>
      {error ? (
        <p role="alert" className="text-sm font-bold">
          {error}
        </p>
      ) : stories === null ? (
        <p className="text-sm font-bold">Fetching news...</p>
      ) : stories.length === 0 ? (
        <p className="text-sm text-muted-foreground">No recent local stories found.</p>
      ) : (
        <ul
          tabIndex={0}
          aria-label={`News for ${label}`}
          className="flex max-h-64 flex-col divide-y-2 divide-foreground overflow-y-auto border-2 border-foreground outline-none focus-visible:ring-4 focus-visible:ring-ring"
        >
          {stories.map((story) => (
            <li key={story.id} className="flex flex-col gap-1 px-3 py-2">
              <a
                href={story.link}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold underline decoration-accent decoration-2 underline-offset-4"
              >
                {story.headline}
              </a>
              <span className="text-xs text-muted-foreground tabular-nums">
                {[story.source, formatDate(story.storyDate)].filter(Boolean).join(" · ")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default LocationNews;
