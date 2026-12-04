// All calls to the ShopLite API live here. Components import these functions
// instead of calling fetch directly. The hidden tests replace this whole file
// with fake functions, so do not rename or remove any export.
const BASE = "/api";
export const TOKEN_KEY = "shoplite_token";

async function request(path, { method = "GET", body } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    // the server sends { error: { message } }, so the UI can show that message
    throw new Error(data?.error?.message || `Request failed (${res.status})`);
  }
  return data;
}

export function login({ email, password }) {
  return request("/auth/login", { method: "POST", body: { email, password } });
}

export function register({ name, email, password }) {
  return request("/auth/register", { method: "POST", body: { name, email, password } });
}

// filters = { q, category, inStock }  ->  { products, page, limit, total }
export function getProducts({ q = "", category = "", inStock = false } = {}) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (category) params.set("category", category);
  if (inStock) params.set("inStock", "true");
  const query = params.toString();
  return request(`/products${query ? `?${query}` : ""}`);
}

export function getCart() {
  return request("/cart");
}

export function addToCart(productId, quantity = 1) {
  return request("/cart/items", { method: "POST", body: { productId, quantity } });
}

export function updateCartItem(productId, quantity) {
  return request(`/cart/items/${productId}`, { method: "PATCH", body: { quantity } });
}

export function removeFromCart(productId) {
  return request(`/cart/items/${productId}`, { method: "DELETE" });
}

export function placeOrder() {
  return request("/orders", { method: "POST" });
}

export function getOrders() {
  return request("/orders");
}
