import { useEffect, useState } from "react";
import { getCurrentUser } from "../../Common/Services/Auth/AuthService";
import { buildBasicBrief, getDailyBrief } from "../../Common/Services/briefService";
import { getNewsForLocation } from "../../Common/Services/newsService";
import { Card, CardDescription, CardTag } from "@/Components/ui/card";

// Conversational summary for the primary location, shown at the top of Home.
// Uses the AI brief from Cloud Code; falls back to a basic summary without it.
const DailyBrief = ({ place, weather }) => {
  const [brief, setBrief] = useState(null); // { text, ai }
  const [error, setError] = useState("");

  const placeName = place.neighborhood
    ? `${place.neighborhood}, ${place.city}`
    : place.city;

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      const aiBrief = await getDailyBrief();
      if (aiBrief) return aiBrief;

      const stories = await getNewsForLocation(place).catch(() => []);
      return {
        ai: false,
        text: buildBasicBrief({
          firstName: getCurrentUser()?.get("firstName"),
          place: placeName,
          weather,
          stories,
        }),
      };
    };

    load()
      .then((result) => {
        if (!ignore) setBrief(result);
      })
      .catch(() => {
        if (!ignore) setError("Your daily brief is unavailable right now.");
      });

    return () => {
      ignore = true;
    };
    // reload only when the primary place changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place.zip, place.neighborhood]);

  return (
    <Card tone="secondary" className="rise mt-4" aria-live="polite">
      <CardTag>Your daily brief</CardTag>
      {error ? (
        <p role="alert" className="font-bold">
          {error}
        </p>
      ) : brief ? (
        <>
          <p className="text-lg leading-relaxed text-pretty">{brief.text}</p>
          <CardDescription>
            {brief.ai
              ? `AI summary for ${placeName}. It can make mistakes; check the stories below.`
              : `Basic summary for ${placeName}. The AI brief is not connected yet.`}
          </CardDescription>
        </>
      ) : (
        <p className="text-lg font-bold">Putting together your brief...</p>
      )}
    </Card>
  );
};

export default DailyBrief;
