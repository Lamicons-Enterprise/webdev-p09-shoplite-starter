import { Router } from "express";
import { z } from "zod";
import { Cart } from "../models/Cart.js";
import { Product } from "../models/Product.js";
import { requireAuth } from "../middleware/auth.js";
import { HttpError } from "../utils/httpError.js";
import { validate, isValidId } from "../utils/validate.js";

const router = Router();
router.use(requireAuth); // every cart route needs a logged-in user (req.user.id)

// TIP: write one helper that loads the cart with .populate("items.product") and builds
// { items: [{ product: { id, name, price, stock }, quantity, lineTotal }], total }
// and use it in every route below.

// GET /api/cart -> 200 cart (a new user gets { items: [], total: 0 })
router.get("/", async (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

// POST /api/cart/items { productId, quantity? (default 1) } -> 200 cart
// 400 validation, 404 "Product not found", 409 "Not enough stock"
router.post("/items", async (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

// PATCH /api/cart/items/:productId { quantity } -> 200 cart
// 400 validation, 404 "Item not in cart", 409 "Not enough stock"
router.patch("/items/:productId", async (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

// DELETE /api/cart/items/:productId -> 200 cart, 404 "Item not in cart"
router.delete("/items/:productId", async (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

export default router;
