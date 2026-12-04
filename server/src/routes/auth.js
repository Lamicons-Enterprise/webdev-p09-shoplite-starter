import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { User } from "../models/User.js";
import { signToken } from "../middleware/auth.js";
import { HttpError } from "../utils/httpError.js";
import { validate } from "../utils/validate.js";

const router = Router();

// TODO: zod schema for register: name (non-empty), email (valid email), password (at least 6 chars)
// Then call: const data = validate(registerSchema, req.body)

// POST /api/auth/register  { name, email, password }
// 201 -> { token, user: { id, name, email, role } }
// 400 -> validation failed, 409 -> "Email already registered"
// Hash the password with bcrypt. The role is ALWAYS "user" (never read it from the body).
router.post("/register", async (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

// POST /api/auth/login  { email, password }
// 200 -> { token, user }
// 401 -> "Invalid email or password" (same message for unknown email and wrong password)
router.post("/login", async (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

export default router;
