import { runCloudFunction } from "./newsService";

// The daily brief for the user's primary location, written by the getDailyBrief
// Cloud Code function (cloud/main.js) from weather, alerts and local news.
// Resolves with { text, ai, generatedAt, place }, or null when Cloud Code is
// not available yet (the caller then shows buildBasicBrief instead).
export const getDailyBrief = async () => {
  const brief = await runCloudFunction("getDailyBrief");
  return brief?.text ? brief : null;
};

// Plain one-paragraph summary built in the browser, with no AI involved.
export const buildBasicBrief = ({ firstName, place, weather, stories }) => {
  const parts = [`Hey ${firstName || "there"},`];
  if (weather) {
    parts.push(
      `it's ${weather.current}° and ${weather.conditions.toLowerCase()} in ${place}, with a high of ${weather.high}° and a low of ${weather.low}°.`
    );
  } else {
    parts.push(`here's the latest for ${place}.`);
  }
  if (stories.length > 0) {
    const headlines = stories.slice(0, 2).map((story) => story.headline);
    parts.push(`In the news: ${headlines.join("; ")}.`);
  }
  return parts.join(" ");
};
