import Main from "./Components/Main";
import Layout from "./Components/Layout";
import News from "./Components/News";
import * as Env from "./environments";
import Parse from "parse";
import { Routes, Route } from "react-router";

Parse.initialize(Env.APPLICATION_ID, Env.JAVASCRIPT_KEY);
Parse.serverURL = Env.SERVER_URL;

function App() {
  // return <Main />;
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Main />} />          {/* "/" */}
        <Route path="news" element={<News />} />    {/* "/news" */}
      </Route>
    </Routes>
  );
}

export default App;
