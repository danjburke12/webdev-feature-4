import Parse from "parse";

// setup object
const WeatherReport = Parse.Object.extend("weatherReport");
export const createWeatherReport = (
  city,
  state,
  high,
  low,
  current,
  conditions
) => {
  const report = new WeatherReport();

  //suply each weather data element
  report.set("city", city);
  report.set("state", state);
  report.set("high", high);
  report.set("low", low);
  report.set("current", current);
  report.set("conditions", conditions);

  return report.save();
};

// use weather report via their Back4App cids (city ids)
export const getWeatherReportById = (id) => {
  const query = new Parse.Query(WeatherReport);
  return query.get(id);
};

export const getAllWeatherReports = () => {
  const query = new Parse.Query(WeatherReport);
  return query.find();
};

export const removeWeatherReport = (id) => {
  const query = new Parse.Query(WeatherReport);

  return query.get(id).then((report) => {
    return report.destroy();
  });
};

