import { useState, useEffect } from "react";
import NewsList from "./NewsList";
import { getAllNewsFeeds } from "../Common/Services/newsService";

const News = () => {
  // store news feed returned by service
  const [newsFeed, setNewsFeed] = useState([]);
  // track loading
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllNewsFeeds()
      .then((feed) => {
        setNewsFeed(feed);
      })
      .finally(() => {
        // stop loading memo when request ends
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Fetching news...</p>;

  return (
    <div>
      <h1>News Feed</h1>
      <NewsList newsFeed={newsFeed} />
    </div>
  );
};

export default News;
