import mongoose from "mongoose";
import { toJSON } from "./toJSON.js";

// Each order item is a copy (snapshot) of the product at the time of the order,
// so the order does not change if the admin edits the product later.
const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true }, // paise
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: { type: [orderItemSchema], required: true },
    total: { type: Number, required: true }, // paise
    status: { type: String, enum: ["placed", "cancelled"], default: "placed" },
  },
  { timestamps: true, toJSON }
);

export const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);
