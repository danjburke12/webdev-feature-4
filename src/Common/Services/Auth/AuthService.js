import Parse from "parse";

// Returns one message listing the rules the password still breaks, otherwise "".
// e.g. "Password needs a number and a capital letter."
export const validatePassword = (password = "") => {
  const missing = [];
  if (password.length < 8) missing.push("at least 8 characters");
  if (!/\d/.test(password)) missing.push("a number");
  if (!/[A-Z]/.test(password)) missing.push("a capital letter");
  if (missing.length === 0) return "";

  const last = missing.pop();
  const list =
    missing.length === 0
      ? last
      : `${missing.join(", ")}${missing.length > 1 ? "," : ""} and ${last}`;
  return `Password needs ${list}.`;
};

// Register a new user
export const createUser = ({ firstName, lastName, email, password }) => {
  const passwordError = validatePassword(password);
  if (passwordError) return Promise.reject(new Error(passwordError));

  const user = new Parse.User();

  user.set("username", email); // Parse requires a username
  user.set("email", email);
  user.set("password", password);
  user.set("firstName", firstName);
  user.set("lastName", lastName);

  return user.signUp();
};

// Log in with email + password. Resolves with the Parse.User; rejects on bad credentials.
export const loginUser = ({ email, password }) => {
  return Parse.User.logIn(email, password);
};

// Clear the local session and invalidate it on the server.
export const logoutUser = () => {
  return Parse.User.logOut();
};

// Synchronous check against the cached session in localStorage 
export const checkUser = () => {
  return !!Parse.User.current()?.authenticated();
};

// The cached Parse.User, or null when logged out.
export const getCurrentUser = () => {
  return Parse.User.current() ?? null;
};
