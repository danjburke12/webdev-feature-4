import { Link } from "react-router";

// Form for login and register. `isLogin` hides the name fields.
const AuthForm = ({ user, isLogin, error, loading, onChange, onSubmit }) => {
  return (
    <form onSubmit={onSubmit} autoComplete="off">
      {!isLogin && (
        <>
          <div className="form-group">
            <label htmlFor="first-name-input">First Name</label>
            <br />
            <input
              type="text"
              id="first-name-input"
              name="firstName"
              value={user.firstName}
              onChange={onChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="last-name-input">Last Name</label>
            <br />
            <input
              type="text"
              id="last-name-input"
              name="lastName"
              value={user.lastName}
              onChange={onChange}
              required
            />
          </div>
        </>
      )}

      <div className="form-group">
        <label htmlFor="email-input">Email</label>
        <br />
        <input
          type="email"
          id="email-input"
          name="email"
          value={user.email}
          onChange={onChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="password-input">Password</label>
        <br />
        <input
          type="password"
          id="password-input"
          name="password"
          value={user.password}
          onChange={onChange}
          required
        />
      </div>

      {error && <p role="alert">{error}</p>}

      <div className="form-group">
        <button type="submit" disabled={loading}>
          {loading ? "Please wait..." : isLogin ? "Log In" : "Register"}
        </button>
      </div>
      {/* Login vs register view */}
      {isLogin ? (
        <p>
          Need an account? <Link to="/register">Register</Link>
        </p>
      ) : (
        <p>
          Already have an account? <Link to="/">Log in</Link>
        </p>
      )}
    </form>
  );
};

export default AuthForm;
