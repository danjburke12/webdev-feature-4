const NewsList = ({ newsFeed }) => {
  return (
    <div>
      {newsFeed.length > 0 ? (
        <ul>
            {/* Display each news headline in a list */}
          {newsFeed.map((feed) => (
            <li key={feed.cid}>
              <h2>
                {feed.get("headline")}
            </h2>

            <p>Location: {feed.get("City")}, {feed.get("State")}</p>

              <p>Last Updated: {feed.get("storyDate")?.toLocaleDateString()}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p>No news today.</p>
      )}
    </div>
  );
};

export default NewsList;
