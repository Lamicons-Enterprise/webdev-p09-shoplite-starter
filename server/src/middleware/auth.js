import jwt from "jsonwebtoken";
import { HttpError } from "../utils/httpError.js";

// Creates a JWT for a user.
// Payload must be exactly: { sub: <user id as a string>, role: "user" | "admin" }
// Sign it with process.env.JWT_SECRET (read it here, inside the function) and expiresIn "1h".
export function signToken(user) {
  // TODO
  throw new Error("Not implemented");
}

// Middleware: reads the header "Authorization: Bearer <token>".
// - header missing or not "Bearer <token>"  -> throw new HttpError(401, "Authentication required")
// - jwt.verify fails (bad or expired token) -> throw new HttpError(401, "Invalid or expired token")
// - otherwise set req.user = { id: payload.sub, role: payload.role } and call next()
export function requireAuth(req, res, next) {
  // TODO
  throw new Error("Not implemented");
}

// Middleware: use it after requireAuth. If req.user.role is not "admin"
// throw new HttpError(403, "Admin only"), otherwise call next().
export function requireAdmin(req, res, next) {
  // TODO
  throw new Error("Not implemented");
}
