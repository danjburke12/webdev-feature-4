import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  checkUser,
  verifySession,
  createUser,
  validatePassword,
} from "../../Common/Services/Auth/AuthService";
import AuthForm from "./AuthForm";
import AuthPage from "./AuthPage";

// Register form
const Register = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!checkUser()) return;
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

    // check password rules before calling the server
    const passwordError = validatePassword(user.password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setLoading(true);
    try {
      await createUser(user); // signUp also logs the user in
      navigate("/home", { replace: true });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <AuthPage title="Register">
      <AuthForm
        user={user}
        isLogin={false}
        error={error}
        loading={loading}
        onChange={onChange}
        onSubmit={onSubmit}
      />
    </AuthPage>
  );
};

export default Register;
