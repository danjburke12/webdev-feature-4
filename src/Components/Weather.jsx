import { useState, useEffect } from "react";
import { getAllWeatherReports } from "../Common/Services/weatherService";
import WeatherList from "./WeatherList";

const Weather = () => {
  const [weatherReports, setWeatherReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllWeatherReports()
      .then((reports) => {
        setWeatherReports(reports);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Loading weather reports...</p>;

  return (
    <div>
      <h1>Weather Reports</h1>
      <WeatherList weatherReports={weatherReports} />
    </div>
  );
};

export default Weather;
