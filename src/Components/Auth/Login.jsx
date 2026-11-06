import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { checkUser, loginUser } from "../../Common/Services/Auth/AuthService";
import AuthForm from "./AuthForm";

// Login form
const Login = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // already logged in, then skip form
  useEffect(() => {
    if (checkUser()) navigate("/weather", { replace: true });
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
      navigate("/weather", { replace: true });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Log In</h2>
      <AuthForm
        user={user}
        isLogin={true}
        error={error}
        loading={loading}
        onChange={onChange}
        onSubmit={onSubmit}
      />
    </div>
  );
};

export default Login;
