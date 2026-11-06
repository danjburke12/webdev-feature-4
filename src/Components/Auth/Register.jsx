import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { checkUser, createUser } from "../../Common/Services/Auth/AuthService";
import AuthForm from "./AuthForm";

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
      await createUser(user); // signUp also logs the user in
      navigate("/weather", { replace: true });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Register</h2>
      <AuthForm
        user={user}
        isLogin={false}
        error={error}
        loading={loading}
        onChange={onChange}
        onSubmit={onSubmit}
      />
    </div>
  );
};

export default Register;
