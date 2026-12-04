import mongoose from "mongoose";
import { toJSON } from "./toJSON.js";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 1 }, // in paise, whole number
    category: { type: String, required: true, trim: true, lowercase: true },
    stock: { type: Number, required: true, min: 0, default: 0 }, // whole number
  },
  { timestamps: true, toJSON }
);

export const Product = mongoose.models.Product || mongoose.model("Product", productSchema);
