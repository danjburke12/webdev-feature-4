import { Link } from "react-router";
import { validatePassword } from "../../Common/Services/Auth/AuthService";
import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";

const linkClass =
  "font-bold text-card-foreground underline decoration-accent decoration-2 underline-offset-4";

// Form for login and register. `isLogin` hides the name fields.
const AuthForm = ({ user, isLogin, error, loading, onChange, onSubmit }) => {
  // live feedback while typing; rules only apply when creating an account
  const passwordHint = isLogin ? "" : validatePassword(user.password);

  return (
    <form onSubmit={onSubmit} autoComplete="off" className="flex flex-col gap-4">
      {!isLogin && (
        <>
          <div className="form-group flex flex-col gap-1.5">
            <Label htmlFor="first-name-input">First Name</Label>
            <Input
              type="text"
              id="first-name-input"
              name="firstName"
              value={user.firstName}
              onChange={onChange}
              required
            />
          </div>
          <div className="form-group flex flex-col gap-1.5">
            <Label htmlFor="last-name-input">Last Name</Label>
            <Input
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

      <div className="form-group flex flex-col gap-1.5">
        <Label htmlFor="email-input">Email</Label>
        <Input
          type="email"
          id="email-input"
          name="email"
          value={user.email}
          onChange={onChange}
          required
        />
      </div>

      <div className="form-group flex flex-col gap-1.5">
        <Label htmlFor="password-input">Password</Label>
        <Input
          type="password"
          id="password-input"
          name="password"
          value={user.password}
          onChange={onChange}
          aria-describedby={passwordHint ? "password-hint" : undefined}
          required
        />
        {/* lists only the rules still missing; disappears once all are met */}
        {passwordHint && (
          <p id="password-hint" className="text-sm text-muted-foreground">
            {passwordHint}
          </p>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md border-2 border-foreground bg-destructive px-3 py-2 text-sm font-bold text-destructive-foreground"
        >
          {error}
        </p>
      )}

      <div className="form-group">
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? "Please wait..." : isLogin ? "Log In" : "Register"}
        </Button>
      </div>
      {/* Login vs register view */}
      {isLogin ? (
        <p className="text-sm text-muted-foreground">
          Need an account?{" "}
          <Link to="/register" className={linkClass}>
            Register
          </Link>
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/" className={linkClass}>
            Log in
          </Link>
        </p>
      )}
    </form>
  );
};

export default AuthForm;
