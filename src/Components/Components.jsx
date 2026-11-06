import Weather from "./Weather";
import Layout from "./Layout";
import News from "./News";
import Login from "./Auth/Login";
import Register from "./Auth/Register";
import * as Env from "../environments";
import Parse from "parse";
import { Routes, Route } from "react-router";
import ProtectedRoute from "./ProtectedRoute/ProtectedRoute";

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