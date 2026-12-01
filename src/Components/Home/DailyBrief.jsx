import { useEffect, useState } from "react";
import { getCurrentUser } from "../../Common/Services/Auth/AuthService";
import { buildBasicBrief, getDailyBrief } from "../../Common/Services/briefService";
import { getNewsForLocation } from "../../Common/Services/newsService";
import { Card, CardDescription, CardTag } from "@/Components/ui/card";

const nameOf = (place) =>
  place.neighborhood ? `${place.neighborhood}, ${place.city}` : place.city;

// One paragraph of the brief; a leading "Place:" is set in bold.
const BriefParagraph = ({ text, names }) => {
  const lead = names.find((name) => text.startsWith(`${name}:`));
  return (
    <p className="text-lg leading-relaxed text-pretty">
      {lead ? (
        <>
          <strong>{lead}:</strong>
          {text.slice(lead.length + 1)}
        </>
      ) : (
        text
      )}
    </p>
  );
};

// Conversational summary of the featured locations (up to five), shown at the
// top of Home. Uses the AI brief from Cloud Code; falls back to a basic summary.
// `refreshKey` changes after Home refreshes; the old brief stays on screen
// until the new one arrives.
const DailyBrief = ({ tiles, refreshKey = 0 }) => {
  const [brief, setBrief] = useState(null); // { text, ai }
  const [error, setError] = useState("");

  const names = tiles.map((tile) => nameOf(tile.place));
  const key = tiles.map((tile) => `${tile.place.zip}|${tile.place.neighborhood}`).join(",");

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      const aiBrief = await getDailyBrief();
      if (aiBrief) return aiBrief;

      const entries = await Promise.all(
        tiles.map(async (tile) => ({
          place: nameOf(tile.place),
          weather: tile.weather,
          stories: await getNewsForLocation(tile.place).catch(() => []),
        }))
      );
      return {
        ai: false,
        text: buildBasicBrief({ firstName: getCurrentUser()?.get("firstName"), entries }),
      };
    };

    load()
      .then((result) => {
        if (!ignore) {
          setBrief(result);
          setError("");
        }
      })
      .catch(() => {
        if (!ignore) setError("Your daily brief is unavailable right now.");
      });

    return () => {
      ignore = true;
    };
    // reload only when the featured places change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, refreshKey]);

  const summary = names.length > 1 ? `${names.length} locations` : names[0];

  return (
    <Card tone="secondary" className="rise mt-4" aria-live="polite">
      <CardTag>Your daily brief</CardTag>
      {error ? (
        <p role="alert" className="font-bold">
          {error}
        </p>
      ) : brief ? (
        <>
          <div className="flex flex-col gap-4">
            {brief.text
              .split(/\n{2,}/)
              .filter(Boolean)
              .map((paragraph) => (
                <BriefParagraph key={paragraph} text={paragraph} names={brief.places ?? names} />
              ))}
          </div>
          <CardDescription>
            {brief.ai
              ? `This summary is AI and can make mistakes, please verify all important info.`
              : `Basic summary for ${summary}. The AI brief is not connected yet.`}
          </CardDescription>
        </>
      ) : (
        <p className="text-lg font-bold">Putting together your brief...</p>
      )}
    </Card>
  );
};

export default DailyBrief;
