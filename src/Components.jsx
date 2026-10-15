import Weather from "./Components/Weather";
import Layout from "./Components/Layout";
import News from "./Components/News";
import * as Env from "./environments";
import Parse from "parse";
import { Routes, Route } from "react-router";

Parse.initialize(Env.APPLICATION_ID, Env.JAVASCRIPT_KEY);
Parse.serverURL = Env.SERVER_URL;

function Components() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Weather />} />          {/* "/" */}
        <Route path="news" element={<News />} />    {/* "/news" */}
      </Route>
    </Routes>
  );
}

export default Components;