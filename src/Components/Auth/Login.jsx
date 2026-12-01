import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { checkUser, loginUser, verifySession } from "../../Common/Services/Auth/AuthService";
import AuthForm from "./AuthForm";
import AuthPage from "./AuthPage";

// Login form
const Login = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // already logged in, then skip form
  useEffect(() => {
    if (!checkUser()) return;
    // only skip the form when the saved session is still valid
    verifySession().then((ok) => {
      if (ok) navigate("/home", { replace: true });
    });
  }, [navigate]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setUser((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await loginUser(user);
      navigate("/home", { replace: true });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <AuthPage title="Log In">
      <AuthForm
        user={user}
        isLogin={true}
        error={error}
        loading={loading}
        onChange={onChange}
        onSubmit={onSubmit}
      />
    </AuthPage>
  );
};

export default Login;
