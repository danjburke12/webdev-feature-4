const WeatherList = ({ weatherReports }) => {
  return (
    <div>
      {weatherReports.length > 0 ? (
        <ul>
          {weatherReports.map((report) => (
            <li key={report.cid}>
              <h2>
                {report.get("city")}, {report.get("state")}
              </h2>

              <p>Current: {report.get("current")}°</p>
              <p>High: {report.get("high")}°</p>
              <p>Low: {report.get("low")}°</p>
              <p>Conditions: {report.get("conditions")}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p>No weather reports found.</p>
      )}
    </div>
  );
};

export default WeatherList;
