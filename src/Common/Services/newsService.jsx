import Parse from "parse";
import { CLOUD_CODE_ENABLED } from "../../environments";

// setup object
const NewsFeed = Parse.Object.extend("newsFeed");
export const createNewsFeed = (
  city,
  state,
  headline,
  storyDate
) => {
  const report = new NewsFeed();

  report.set("City", city);
  report.set("State", state);
  report.set("headline", headline);
  report.set("storyDate", storyDate);

  return report.save();
};


// use news feed via their Back4App cids (city ids)
export const getNewsFeedById = (id) => {
  const query = new Parse.Query(NewsFeed);
  return query.get(id);
};

export const getAllNewsFeeds = () => {
  const query = new Parse.Query(NewsFeed);
  return query.find();
};

export const removeNewsFeed = (id) => {
  const query = new Parse.Query(NewsFeed);

  return query.get(id).then((report) => {
    return report.destroy();
  });
};


// ---- Live local news for a user's saved locations ----
// Stories come from the getLocalNews Cloud Code function (cloud/main.js), which
// pulls Patch + Google News feeds and stores them in the newsFeed table.
// Each story: { id, headline, link, source, summary, storyDate (ISO string) }

// Run a Cloud Code function. Resolves with null when Cloud Code is switched off
// (see CLOUD_CODE_ENABLED) or the function has not been deployed (Parse code 141).
export const runCloudFunction = async (name, params) => {
  if (!CLOUD_CODE_ENABLED) return null;
  try {
    return await Parse.Cloud.run(name, params);
  } catch (error) {
    if (error?.code === 141 && /invalid function/i.test(error.message ?? "")) {
      return null;
    }
    throw error;
  }
};

// Fallback until Cloud Code is deployed: read the town's Patch feed straight
// from the browser (Patch allows cross-origin requests; Google News does not).
const fetchPatchInBrowser = async ({ city, state }) => {
  const stateSlug = state.trim().toLowerCase().replace(/\s+/g, "-");
  const townSlug = city.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!stateSlug || !townSlug) return [];

  const response = await fetch(`https://patch.com/feeds/${stateSlug}/${townSlug}`);
  if (!response.ok) throw new Error("Local news is unavailable right now.");
  const xml = new DOMParser().parseFromString(await response.text(), "text/xml");

  return [...xml.querySelectorAll("item")]
    .map((item) => {
      const text = (tag) => item.querySelector(tag)?.textContent.trim() ?? "";
      const link = text("link").replace(/^http:/, "https:").split("?")[0];
      const date = new Date(text("pubDate"));
      return {
        id: link,
        headline: text("title"),
        link: /^https:\/\//.test(link) ? link : "",
        source: "Patch",
        summary: text("description").slice(0, 300),
        storyDate: Number.isNaN(date.getTime()) ? null : date.toISOString(),
      };
    })
    .filter((story) => story.headline && story.link);
};

const newsRequests = new Map(); // one request per place per page load

// News for one saved place ({ zip, neighborhood, city, state }). With
// { refresh: true } the server skips its 30 minute cache and fetches fresh stories.
export const getNewsForLocation = (place, { refresh = false } = {}) => {
  const key = `${place.zip}|${place.neighborhood}`;
  if (refresh) newsRequests.delete(key);
  if (!newsRequests.has(key)) {
    const request = runCloudFunction("getLocalNews", {
      zip: place.zip,
      neighborhood: place.neighborhood,
      refresh,
    })
      .then((result) => result?.stories ?? fetchPatchInBrowser(place))
      .catch((error) => {
        newsRequests.delete(key); // let the next call retry
        throw error;
      });
    newsRequests.set(key, request);
  }
  return newsRequests.get(key);
};
