import Parse from "parse";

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

