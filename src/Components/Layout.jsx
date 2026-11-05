import { Link, Outlet, useNavigate } from "react-router";
import { logoutUser } from "../Common/Services/Auth/AuthService";

const Layout = () => {
  const navigate = useNavigate();

  const onLogout = async () => {
    try {
      await logoutUser();
    } finally {
      navigate("/", { replace: true });
    }
  };

  return (
    <div>
      <nav>
        <Link to="/weather">Weather</Link>
        <br />
        <Link to="/news">News</Link>
      </nav>
      <Outlet />
      <hr />
      <button onClick={onLogout}>Log Out</button>
    </div>
  );
};
export default Layout;
