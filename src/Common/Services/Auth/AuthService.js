import Parse from "parse";

// Register a new user
export const createUser = ({ firstName, lastName, email, password }) => {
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
