import Parse from "parse";

// setup object
const WeatherReport = Parse.Object.extend("weatherReport");
const City = Parse.Object.extend("city");
export const createWeatherReport = (
  cityId,
  high,
  low,
  current,
  conditions,
  neighborhood
) => {
  const report = new WeatherReport();
  const cityPointer = City.createWithoutData(cityId);

  // supply each weather data element
  report.set("city", cityPointer);
  report.set("high", high);
  report.set("low", low);
  report.set("current", current);
  report.set("conditions", conditions);
  report.set("neighborhood", neighborhood);

  return report.save();
};

// use weather reports via their Back4App id
export const getWeatherReportById = (id) => {
  const query = new Parse.Query(WeatherReport);
  query.include("city");
  return query.get(id);
};

export const getAllWeatherReports = () => {
  const query = new Parse.Query(WeatherReport);
  query.include("city");
  return query.find();
};

export const removeWeatherReport = (id) => {
  const query = new Parse.Query(WeatherReport);

  return query.get(id).then((report) => {
    return report.destroy();
  });
};
