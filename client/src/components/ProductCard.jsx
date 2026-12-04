import { formatPrice } from "../format.js";

// Props: product = { id, name, category, price, stock, ... }, onAdd(product)
// Render an <article> with:
//   <h3> product name, the category text, the price (formatPrice), "In stock" or "Out of stock",
//   and a button "Add to cart" (disabled when stock is 0) that calls onAdd(product).
export default function ProductCard({ product, onAdd }) {
  // TODO
  return null;
}
