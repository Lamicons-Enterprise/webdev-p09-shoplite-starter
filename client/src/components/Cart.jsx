import { useEffect, useState } from "react";
import { getCart, placeOrder, removeFromCart, updateCartItem } from "../api.js";
import { formatPrice } from "../format.js";

// See README "Client components" for the full contract:
// - on mount: getCart(), show "Loading cart..." until it resolves
// - <ul aria-label="Cart items">, one <li> per item: name, "Qty: <n>", line total,
//   buttons "Decrease quantity of <name>" (disabled at 1), "Increase quantity of <name>", "Remove <name>"
// - "Total: ₹..." and a "Place order" button; "Your cart is empty" when there are no items
// - after placeOrder(): role="status" "Order placed successfully" and the cart becomes empty
// - errors -> role="alert" with the error message
export default function Cart() {
  // TODO
  return null;
}
