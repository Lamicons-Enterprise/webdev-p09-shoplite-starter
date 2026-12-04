import { Router } from "express";
import { z } from "zod";
import { Product } from "../models/Product.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { HttpError } from "../utils/httpError.js";
import { validate, isValidId } from "../utils/validate.js";

const router = Router();

// TODO: zod schemas for create (name, description?, price, category, stock?) and update (all optional).
// price and stock are whole numbers: z.number().int() ...

// GET /api/products?q=&category=&minPrice=&maxPrice=&inStock=true&sort=&page=&limit=
// 200 -> { products, page, limit, total }
router.get("/", async (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

// GET /api/products/:id
// 200 -> product, 400 -> "Invalid id", 404 -> "Product not found"
router.get("/:id", async (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

// POST /api/products (admin only) -> 201 product
router.post("/", requireAuth, requireAdmin, async (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

// PATCH /api/products/:id (admin only) -> 200 updated product
router.patch("/:id", requireAuth, requireAdmin, async (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

// DELETE /api/products/:id (admin only) -> 204 with no body
router.delete("/:id", requireAuth, requireAdmin, async (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

export default router;
