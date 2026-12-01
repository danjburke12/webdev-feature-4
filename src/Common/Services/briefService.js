import { runCloudFunction } from "./newsService";

// The daily brief for the user's featured locations (up to five), written by
// the getDailyBrief Cloud Code function (cloud/main.js) from weather, alerts and
// local news. Resolves with { text, ai, generatedAt, places }, or null when
// Cloud Code is not available yet (the caller then shows buildBasicBrief).
// `text` is paragraphs separated by blank lines: a greeting, then one per place.
// { refresh: true } skips the 3 hour cache and writes a new brief.
export const getDailyBrief = async ({ refresh = false } = {}) => {
  const brief = await runCloudFunction("getDailyBrief", { refresh });
  return brief?.text ? brief : null;
};

// Plain summary built in the browser, with no AI involved.
// `entries` is [{ place (name), weather, stories }], one per featured location.
export const buildBasicBrief = ({ firstName, entries }) => {
  const paragraphs = [`Hey ${firstName || "there"}, here's the latest.`];
  for (const { place, weather, stories } of entries) {
    const parts = [`${place}:`];
    if (weather) {
      parts.push(
        `it's ${weather.current}° and ${weather.conditions.toLowerCase()}, with a high of ${weather.high}° and a low of ${weather.low}°.`
      );
    }
    if (stories.length > 0) {
      parts.push(`In the news: ${stories.slice(0, 2).map((story) => story.headline).join("; ")}.`);
    }
    paragraphs.push(parts.join(" "));
  }
  return paragraphs.join("\n\n");
};
