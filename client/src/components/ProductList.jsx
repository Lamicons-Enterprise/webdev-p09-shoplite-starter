import { useEffect, useState } from "react";
import { addToCart, getProducts } from "../api.js";
import ProductCard from "./ProductCard.jsx";

// Use these options for the "Category" select.
export const CATEGORIES = [
  { value: "", label: "All categories" },
  { value: "electronics", label: "Electronics" },
  { value: "books", label: "Books" },
  { value: "fashion", label: "Fashion" },
  { value: "home", label: "Home" },
];

// See README "Client components" for the full contract:
// - on mount: getProducts({ q: "", category: "", inStock: false }), show "Loading products..."
// - filter form: "Search", "Category", "In stock only", button "Apply filters"
// - one <ProductCard> per product, "No products found" when the list is empty
// - Add to cart -> addToCart(product.id, 1), then role="status" "Added <name> to cart"
// - errors -> role="alert" with the error message
export default function ProductList() {
  // TODO
  return null;
}
