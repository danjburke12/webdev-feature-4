import Home from "./Home/Home";
import Layout from "./Layout";
import Locations from "./Locations/Locations";
import Games from "./Games/Games";
import Kabloom from "./Games/Kabloom/Kabloom";
import Krillion from "./Games/Krillion/Krillion";
import Settings from "./Settings/Settings";
import Login from "./Auth/Login";
import Register from "./Auth/Register";
import NotFound from "./NotFound/NotFound";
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
        <Route path="home" element={<Home />} />
        <Route path="locations" element={<Locations />} />
        <Route path="games">
          <Route index element={<Games />} />
          <Route path="krillion" element={<Krillion />} />
          <Route path="kabloom" element={<Kabloom />} />
        </Route>
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default Components;
