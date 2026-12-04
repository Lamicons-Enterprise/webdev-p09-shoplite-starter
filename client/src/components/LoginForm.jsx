import { useState } from "react";
import { login } from "../api.js";

// Props: onLogin({ token, user })
// - inputs labelled "Email" and "Password", submit button "Log in"
// - empty email or password -> role="alert" "Email and password are required" (do not call login)
// - otherwise await login({ email, password }) and call onLogin(result)
// - if login throws -> role="alert" with err.message
// Tip: add noValidate to the <form> so the browser does not block an empty submit.
export default function LoginForm({ onLogin }) {
  // TODO
  return null;
}
