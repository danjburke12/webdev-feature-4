import { useState, useEffect } from "react";
import { getAllWeatherReports } from "../Common/Services/weatherService";
import MainList from "./MainList";

const Main = () => {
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
      <MainList weatherReports={weatherReports} />
    </div>
  );
};

export default Main;
