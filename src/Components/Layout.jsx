import { Link, Outlet } from "react-router";

const Layout = () => (
  <div>
    <nav>
      <Link to="/">Weather</Link>
      <br />
      <Link to="/news">News</Link>
    </nav>
    <Outlet />
  </div>
);
export default Layout;
