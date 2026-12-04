import * as api from "../../client/src/api.js"; // this is the fake api from tests/setup.js

// Clear every fake api function so each test starts fresh.
export function resetApi() {
  for (const fn of Object.values(api)) {
    if (typeof fn === "function" && fn.mockReset) fn.mockReset();
  }
}

export { api };

export const phone = { id: "p1", name: "Smart Phone", category: "electronics", price: 1299900, stock: 3, description: "" };
export const book = { id: "p2", name: "Clean Code", category: "books", price: 45000, stock: 5, description: "" };
export const stand = { id: "p3", name: "Phone Stand", category: "electronics", price: 24900, stock: 0, description: "" };

export function listResponse(products) {
  return { products, page: 1, limit: 12, total: products.length };
}

export function cartOf(...rows) {
  const items = rows.map(([product, quantity]) => ({
    product: { id: product.id, name: product.name, price: product.price, stock: product.stock },
    quantity,
    lineTotal: product.price * quantity,
  }));
  return { items, total: items.reduce((sum, i) => sum + i.lineTotal, 0) };
}
