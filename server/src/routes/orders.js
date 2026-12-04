import { Router } from "express";
import { Cart } from "../models/Cart.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { requireAuth } from "../middleware/auth.js";
import { HttpError } from "../utils/httpError.js";
import { isValidId } from "../utils/validate.js";

const router = Router();
router.use(requireAuth);

// POST /api/orders -> place an order from my cart
// 201 order, 400 "Cart is empty", 409 "Not enough stock for <product name>"
// Check ALL items first. If any item fails, change nothing.
// Then reduce stock, save the order (copy name and price), and empty the cart.
router.post("/", async (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

// GET /api/orders -> 200 { orders } (only mine, newest first)
router.get("/", async (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

// GET /api/orders/:id -> 200 order, 404 "Order not found" (also for another user's order)
router.get("/:id", async (req, res) => {
  // TODO
  throw new Error("Not implemented");
});

export default router;
