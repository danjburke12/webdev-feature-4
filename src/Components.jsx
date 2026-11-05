import Weather from "./Components/Weather";
import Layout from "./Components/Layout";
import News from "./Components/News";
import Login from "./Components/Auth/Login";
import Register from "./Components/Auth/Register";
import * as Env from "./environments";
import Parse from "parse";
import { Routes, Route } from "react-router";
import ProtectedRoute from "./Components/ProtectedRoute/ProtectedRoute";

Parse.initialize(Env.APPLICATION_ID, Env.JAVASCRIPT_KEY);
Parse.serverURL = Env.SERVER_URL;

function Components() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* app pages */}
      <Route element={<ProtectedRoute element={Layout} />}>
        <Route path="weather" element={<Weather />} />
        <Route path="news" element={<News />} />
      </Route>
    </Routes>
  );
}

export default Components;