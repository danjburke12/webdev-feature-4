const WeatherList = ({ weatherReports }) => {
  return (
    <div>
      {weatherReports.length > 0 ? (
        <ul>
          {weatherReports.map((report) => {
            const city = report.get("city");
            return (
                <li key={report.id}>
                  <h2>
                    {city
                        ? `${city.get("name")}, ${city.get("state")}`
                        : "city not found"}
                  </h2>
                  {report.get("neighborhood") && (
                      <p>Neighborhood: {report.get("neighborhood")}</p>
                  )}
                  <p>Current: {report.get("current")}°</p>
                  <p>High: {report.get("high")}°</p>
                  <p>Low: {report.get("low")}°</p>
                  <p>Conditions: {report.get("conditions")}</p>
                </li>
            );
          })}
        </ul>
      ) : (
        <p>Error getting weather</p>
      )}
    </div>
  );
};

export default WeatherList;