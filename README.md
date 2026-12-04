# Project 9: ShopLite

## Overview

ShopLite is a small online shop, built end to end: an Express + MongoDB API in `server/` and a React app in `client/`. Users sign up, browse products, fill a cart and place orders. Admins add and edit products. The server checks stock before every order and keeps all money in paise, so totals are always exact.

This is the capstone of the course. It joins everything you built before: REST routes, validation, Mongoose models, JWT auth with roles, React components, routing and API calls.

## Setup

1. Download the starter ZIP and unzip it. Open the folder in VS Code.
2. Run `bun install` in the root folder (the one with `package.json`). One install gets both the server and the client packages.
3. Run `bun test`. The first run downloads a MongoDB binary for the API tests (about 100 MB), so it can take a minute. Every sample test fails at first. Your job is to make them pass, and also the hidden tests described below.
4. To run the app yourself (optional): copy `.env.example` to `.env`, start MongoDB (local or Atlas), then run `bun --env-file=.env server/src/server.js` in one terminal and `bun run dev:client` in another. Open `http://localhost:5173`. Vite sends every `/api/...` call to the server on port 5000.

**Folder structure.**

```text
package.json            one package.json for everything (do not add packages)
server/src/app.js       builds the Express app and exports `app` (given, do not call listen here)
server/src/server.js    connects to MongoDB and calls app.listen (given)
server/src/models/      User, Product, Cart, Order (given, fields are fixed)
server/src/utils/       HttpError class and validate() helper for zod (given)
server/src/middleware/auth.js   signToken, requireAuth, requireAdmin (TODO)
server/src/routes/      auth.js, products.js, cart.js, orders.js (TODO)
client/src/api.js       every fetch call to the API (given, do not rename exports)
client/src/format.js    formatPrice (TODO)
client/src/components/  ProductCard, ProductList, Cart, LoginForm, ProtectedRoute (TODO)
client/src/App.jsx      routes and login state (given)
```

## Requirements

### 1. General API rules

1. `server/src/app.js` exports the Express app as a named export: `export const app`. It does not call `listen`. The tests send requests to it with supertest.
2. All request and response bodies are JSON.
3. **Money is in paise.** Every price and total is a whole number of paise (₹1 = 100 paise). ₹1,299 is stored and sent as `129900`. Never use decimals for money. A price like `899.5` is invalid.
4. **Error format.** Every error response has this shape:

   ```json
   { "error": { "message": "Product not found" } }
   ```

   Validation errors (status 400) also have `details`, one entry per bad field:

   ```json
   {
     "error": {
       "message": "Validation failed",
       "details": [
         { "field": "price", "message": "Invalid input: expected int, received number" }
       ]
     }
   }
   ```

   The tests check `message` exactly and check the `field` names in `details`. They do not check the text of each detail message. The given `validate(schema, body)` helper in `server/src/utils/validate.js` already builds this shape. Throw `new HttpError(status, message)` from any route and the error handler in `app.js` sends the right JSON.
5. Documents are sent with `id` (a string), never `_id` or `__v`. The given models already do this in `toJSON`, so `res.json(doc)` is enough.
6. A user is never sent with the `password` field (the `User` model removes it in `toJSON`).
7. The JWT secret comes from `process.env.JWT_SECRET`. Read it inside your functions, not at the top of the file. The tests set it to `"test-secret"`.

### 2. Data models (given in `server/src/models/`)

| Model | Fields |
|---|---|
| `User` | `name` (required), `email` (required, unique, stored in lowercase), `password` (bcrypt hash), `role` (`"user"` or `"admin"`, default `"user"`), timestamps |
| `Product` | `name` (required, max 100 chars), `description` (default `""`), `price` (paise, whole number, at least 1), `category` (lowercase text like `"electronics"`), `stock` (whole number, at least 0, default 0), timestamps |
| `Cart` | `user` (ref User, one cart per user), `items`: list of `{ product (ref Product), quantity }` |
| `Order` | `user` (ref User), `items`: list of `{ product, name, price, quantity }` copied from the product when the order is placed, `total` (paise), `status` (`"placed"`), timestamps |

Each model file uses a named export: `import { Product } from "./models/Product.js"`. The tests use these models to create seed data, so do not rename models or fields.

### 3. Auth and roles

| Rule | Detail |
|---|---|
| Token | `signToken(user)` signs `{ sub: <user id as string>, role: <"user" or "admin"> }` with `JWT_SECRET`, `expiresIn: "1h"` |
| Sending the token | Header `Authorization: Bearer <token>` |
| `requireAuth` | No header, or not in the form `Bearer <token>` → 401 `"Authentication required"`. Token fails `jwt.verify` (bad or expired) → 401 `"Invalid or expired token"`. Otherwise set `req.user = { id: payload.sub, role: payload.role }` |
| `requireAdmin` | Used after `requireAuth`. `req.user.role` is not `"admin"` → 403 `"Admin only"` |
| Roles | `user`: shop, cart, own orders. `admin`: also create, update and delete products. Signup always creates a `user`. Admin accounts are created directly in the database (the tests do this) |

The tests make tokens themselves with the same payload and secret, so your middleware must accept any valid token signed this way.

### 4. API routes

| Method and path | Auth | Body | Success | Errors |
|---|---|---|---|---|
| `POST /api/auth/register` | none | `{ name, email, password }` | 201 `{ token, user }` | 400 validation, 409 `"Email already registered"` |
| `POST /api/auth/login` | none | `{ email, password }` | 200 `{ token, user }` | 401 `"Invalid email or password"` |
| `GET /api/products` | none | query string, see below | 200 `{ products, page, limit, total }` | |
| `GET /api/products/:id` | none | | 200 product | 400 `"Invalid id"`, 404 `"Product not found"` |
| `POST /api/products` | admin | `{ name, description?, price, category, stock? }` | 201 product | 401, 403, 400 validation |
| `PATCH /api/products/:id` | admin | any of the product fields | 200 updated product | 401, 403, 400, 404 `"Product not found"` |
| `DELETE /api/products/:id` | admin | | 204, empty body | 401, 403, 400, 404 `"Product not found"` |
| `GET /api/cart` | user | | 200 cart | 401 |
| `POST /api/cart/items` | user | `{ productId, quantity? }` | 200 cart | 400 validation, 404 `"Product not found"`, 409 `"Not enough stock"` |
| `PATCH /api/cart/items/:productId` | user | `{ quantity }` | 200 cart | 400 validation, 404 `"Item not in cart"`, 409 `"Not enough stock"` |
| `DELETE /api/cart/items/:productId` | user | | 200 cart | 404 `"Item not in cart"` |
| `POST /api/orders` | user | none | 201 order | 400 `"Cart is empty"`, 409 `"Not enough stock for <product name>"` |
| `GET /api/orders` | user | | 200 `{ orders }` | 401 |
| `GET /api/orders/:id` | user | | 200 order | 404 `"Order not found"` |

"user" in the Auth column means any logged-in account (user or admin). "admin" means `requireAuth` then `requireAdmin`.

**Register.**
- `name` must be non-empty, `email` must be a valid email, `password` must have at least 6 characters. Otherwise 400 `"Validation failed"` with `details` that name each bad field (`"name"`, `"email"`, `"password"`). Nothing is saved.
- If the email is already used, 409 `"Email already registered"`.
- Hash the password with `bcrypt.hash` before saving. Never store the plain password.
- The role is always `"user"`, even if the body sends `"role": "admin"`.
- `user` in the response is `{ id, name, email, role, createdAt, updatedAt }`, with no `password`.

**Login.** Find the user by email and check the password with `bcrypt.compare`. For an unknown email and for a wrong password, send the same 401 `"Invalid email or password"`, so an attacker cannot learn which emails are registered.

**Product list query.** All parameters are optional and can be combined.

| Param | Meaning |
|---|---|
| `q` | name contains this text, upper or lower case does not matter (`q=PHONE` matches `"Smart Phone"`) |
| `category` | exact category, for example `electronics` |
| `inStock=true` | only products with `stock` more than 0 |
| `minPrice`, `maxPrice` | price in paise, both inclusive |
| `sort` | `newest` (default, by `createdAt`, newest first), `price_asc`, `price_desc` |
| `page`, `limit` | default `page=1`, `limit=12`. Skip `(page - 1) * limit` products |

`total` is the number of products that match the filters (all pages together), not the number on this page.

**Create and update product.** `name` non-empty (max 100), `category` non-empty, `price` a whole number more than 0, `stock` a whole number 0 or more (default 0), `description` optional text (default `""`). Any rule broken → 400 `"Validation failed"` with the bad fields in `details`. `PATCH` accepts any subset of these fields and changes only those. For `:id` routes, an id that is not a valid ObjectId (24 hex characters) → 400 `"Invalid id"`.

**Cart JSON.** Every cart route answers with the full cart of the logged-in user:

```json
{
  "items": [
    {
      "product": { "id": "665f...", "name": "Wireless Mouse", "price": 59900, "stock": 10 },
      "quantity": 2,
      "lineTotal": 119800
    }
  ],
  "total": 119800
}
```

`lineTotal` = `price × quantity` and `total` = sum of all line totals, both in paise. A user with no cart yet gets `{ "items": [], "total": 0 }`. Each user sees only their own cart.

**Cart rules.**
- `productId` must be a valid id and `quantity` a whole number 1 or more (default 1). Otherwise 400 `"Validation failed"`.
- Adding a product that is already in the cart increases its quantity. The cart never has two lines for the same product.
- **Stock rule:** the quantity in the cart can never be more than the product's current stock. If adding or updating would go above stock, send 409 `"Not enough stock"` and leave the cart unchanged. A product with stock 0 cannot be added.
- `PATCH` sets the quantity (it does not add). `PATCH` and `DELETE` on a product that is not in the cart → 404 `"Item not in cart"`.

**Placing an order (`POST /api/orders`).**
1. Empty cart → 400 `"Cart is empty"`.
2. Check every item against the current stock first. Stock may have changed since the item was added. If any item has more quantity than stock, send 409 `"Not enough stock for <product name>"` (for example `"Not enough stock for Smart Phone"`) and change nothing: no stock is reduced, the cart stays as it was and no order is saved.
3. If all items are fine: reduce each product's stock by its quantity, save the order and empty the cart.
4. Respond 201 with the order:

```json
{
  "id": "6660...",
  "user": "665a...",
  "items": [
    { "product": "665f...", "name": "Smart Phone", "price": 1299900, "quantity": 2 }
  ],
  "total": 2599800,
  "status": "placed",
  "createdAt": "2026-12-04T10:15:00.000Z",
  "updatedAt": "2026-12-04T10:15:00.000Z"
}
```

`GET /api/orders` returns `{ "orders": [...] }`, only the logged-in user's orders, newest first. `GET /api/orders/:id` returns one order, but only if it belongs to the logged-in user; another user's order (or a bad id) gives 404 `"Order not found"`.

### 5. Client

**How the tests fake the API.** Components must call the server only through the functions in `client/src/api.js` (given). In the tests, `tests/setup.js` replaces that whole module with fake functions using bun's `mock.module`, and each test decides what the fakes return. So:
- import from `"../api.js"` with these exact names: `login`, `register`, `getProducts`, `getCart`, `addToCart`, `updateCartItem`, `removeFromCart`, `placeOrder`, `getOrders`. Do not add or import other names from `api.js`.
- do not call `fetch` inside components.
- every api function returns a promise. A failed call rejects with an `Error` whose `message` is the server's error message.

What the fakes return in the tests: `getProducts` → `{ products, page, limit, total }`; `getCart`, `updateCartItem`, `removeFromCart` → a cart `{ items, total }` (same shape as the API); `login` → `{ token, user }`; `placeOrder` → an order.

**Errors.** When an api call fails, show the error message in an element with `role="alert"`, for example `<p role="alert">Server is down</p>`. The tests check this in `LoginForm`. Success messages use `role="status"`, and the element's full text must be the message (the tests compare it exactly).

**`formatPrice(paise)`** in `client/src/format.js` (named export) returns the rupee text with Indian digit grouping and 2 decimals. Tip: `toLocaleString("en-IN", ...)`.

| Input | Output |
|---|---|
| `129900` | `"₹1,299.00"` |
| `12345678` | `"₹1,23,456.78"` |
| `5` | `"₹0.05"` |
| `0` | `"₹0.00"` |

All components are default exports in `client/src/components/<Name>.jsx`. The texts and labels below are what the tests look for, so use them exactly.

**`ProductCard({ product, onAdd })`**
- An `<article>` with the product name in an `<h3>`. Then three more elements, each with only this text: the category (for example `<p>electronics</p>`), the price as `formatPrice(product.price)` (for example `<p>₹12,999.00</p>`), and `In stock` or `Out of stock` (stock 0). The tests find these by their exact text, so do not add other words inside the same element.
- A button `Add to cart` that calls `onAdd(product)`. It is disabled when stock is 0.

**`ProductList()`**
- On first render it calls `getProducts({ q: "", category: "", inStock: false })` and shows `Loading products...` until the promise settles.
- Shows one `ProductCard` per product. If the list is empty it shows `No products found`.
- A filter form with: a text input labelled `Search`, a `<select>` labelled `Category` using the given `CATEGORIES` options (values `""`, `electronics`, `books`, `fashion`, `home`), a checkbox labelled `In stock only`, and a submit button `Apply filters`.
- On submit it calls `getProducts` with exactly `{ q, category, inStock }`: `q` is the trimmed search text, `category` the selected value, `inStock` a boolean. Then it shows the new list.
- When a card's `Add to cart` is clicked it calls `addToCart(product.id, 1)` and then shows `Added <name> to cart` with `role="status"`, for example `Added Clean Code to cart`.

**`Cart()`**
- On first render it calls `getCart()` and shows `Loading cart...` until it resolves.
- No items → shows `Your cart is empty` and no `Place order` button.
- Otherwise a list `<ul aria-label="Cart items">` with one `<li>` per item. Each `<li>` contains the product name, the text `Qty: <quantity>` (for example `Qty: 2`), the line total as `formatPrice(price × quantity)` and three buttons:
  - `Decrease quantity of <name>`: calls `updateCartItem(product.id, quantity - 1)`. Disabled when the quantity is 1.
  - `Increase quantity of <name>`: calls `updateCartItem(product.id, quantity + 1)`.
  - `Remove <name>`: calls `removeFromCart(product.id)`.
  
  After each of these calls, show the cart that the call returned. Use `aria-label` for these button names, for example `<button aria-label="Remove Clean Code">Remove</button>`.
- Below the list, an element whose full text is `Total: <formatPrice(total)>`, for example `Total: ₹26,448.00`, where total is the sum of price × quantity of all items.
- A `Place order` button. It calls `placeOrder()`. On success it shows `Order placed successfully` with `role="status"` and the cart becomes empty (so `Your cart is empty` shows).

**`LoginForm({ onLogin })`**
- Inputs labelled `Email` and `Password` (type `password`) and a submit button `Log in`.
- If email (after trim) or password is empty, show `Email and password are required` with `role="alert"` and do not call `login`. Add `noValidate` to the `<form>` so the browser does not block the submit.
- Otherwise call `login({ email, password })`. On success call `onLogin(result)` with the object `login` resolved with. On failure show the error message with `role="alert"` and do not call `onLogin`.

**`ProtectedRoute({ user, role, children })`**
- `user` is `null` → render `<Navigate to="/login" replace />` (from `react-router`).
- `role` is given and `user.role` is different → render `<p>Access denied</p>`.
- Otherwise render `children`.

## Examples

**Register, then a duplicate.**

```text
POST /api/auth/register
{ "name": "Riya Sharma", "email": "riya@example.com", "password": "secret123", "role": "admin" }

201 Created
{ "token": "eyJhbGciOi...", "user": { "id": "665a...", "name": "Riya Sharma", "email": "riya@example.com", "role": "user", "createdAt": "...", "updatedAt": "..." } }

POST /api/auth/register  (same email again)
409 Conflict
{ "error": { "message": "Email already registered" } }
```

**Product list.** Products in the database: Wireless Mouse (electronics, 59900, stock 10), Phone Stand (electronics, 24900, stock 0), Clean Code (books, 45000, stock 5), Cotton T-Shirt (fashion, 39900, stock 20), Smart Phone (electronics, 1299900, stock 3).

```text
GET /api/products?category=electronics&inStock=true
200 OK
{ "products": [ {"name": "Smart Phone", ...}, {"name": "Wireless Mouse", ...} ], "page": 1, "limit": 12, "total": 2 }

GET /api/products?sort=price_desc&page=2&limit=2
200 OK
{ "products": [ {"name": "Clean Code", ...}, {"name": "Cotton T-Shirt", ...} ], "page": 2, "limit": 2, "total": 5 }
```

**Admin only.**

```text
POST /api/products  (no Authorization header)
401 { "error": { "message": "Authentication required" } }

POST /api/products  (token of a normal user)
403 { "error": { "message": "Admin only" } }

POST /api/products  (admin token)  { "name": "Desk Lamp", "category": "home", "price": 899.5, "stock": -1 }
400 { "error": { "message": "Validation failed", "details": [ { "field": "price", ... }, { "field": "stock", ... } ] } }
```

**Cart and stock.** Smart Phone has stock 3.

```text
POST /api/cart/items { "productId": "<Smart Phone id>", "quantity": 2 }
200 { "items": [ { "product": { "id": "...", "name": "Smart Phone", "price": 1299900, "stock": 3 }, "quantity": 2, "lineTotal": 2599800 } ], "total": 2599800 }

POST /api/cart/items { "productId": "<Smart Phone id>", "quantity": 2 }     (2 + 2 = 4 > 3)
409 { "error": { "message": "Not enough stock" } }
```

**Order.** Cart: Smart Phone × 2 and Clean Code × 1.

```text
POST /api/orders
201 { "id": "...", "items": [...], "total": 2644800, "status": "placed", ... }
```

Now Smart Phone stock is 1, Clean Code stock is 4 and `GET /api/cart` gives `{ "items": [], "total": 0 }`. If instead the admin had reduced Smart Phone stock to 1 before the order, the answer is 409 `{ "error": { "message": "Not enough stock for Smart Phone" } }` and nothing changes.

**Client.** `getCart` resolves with Smart Phone × 2 and Clean Code × 1. The `Cart` component shows:

```text
Smart Phone  [-]  Qty: 2  [+]  ₹25,998.00  [Remove]
Clean Code   [-]  Qty: 1  [+]  ₹450.00     [Remove]     (the - button is disabled)
Total: ₹26,448.00
[Place order]
```

Clicking `Increase quantity of Smart Phone` calls `updateCartItem("<id>", 3)` and shows the cart it returns.

## Grading

There are 45 hidden tests. Your score is the percentage of tests that pass. You need 60% to pass.

| Group | Tests | What is checked |
|---|---|---|
| Auth API | 6 | register (201, bcrypt hash, role always user, 409, 400 details for name, email and password), login (token payload, same 401 message) |
| Products API | 12 | list with filters, search, price range, sorting, pagination, get by id (400/404), admin create/update/delete (including 404 for a missing product), 401/403, validation of paise and stock |
| Cart API | 7 | auth needed, cart per user, line totals and total, adding the same product, stock rule (409), 404 and 400 cases (bad id, bad quantity, item not in cart), update and remove |
| Orders API | 4 | placing an order (total, stock reduced, cart emptied), empty cart, not enough stock changes nothing, order history, privacy and bad ids |
| Client | 16 | `formatPrice`, `ProductCard`, `ProductList`, `Cart`, `LoginForm`, `ProtectedRoute` |

The API tests run against an in-memory MongoDB and create their own users (with tokens) and products. The client tests render your components with Testing Library in a fake browser (happy-dom).

**Common reasons for a bad status.**
- `clone_failed`: the grader could not clone your repo. It is private or the URL is wrong. Make the repo public and check the URL.
- `merge_failed`: your repo could not be combined with the test files. Keep the starter's folder layout and do not add a file named `tests`, `test` or `__tests__`.
- `install_failed`: `bun install` failed. This is rare, because the grader replaces your `package.json` with its own copy. Submit again; if it repeats, contact support.
- `run_failed`: no test report was produced. Usually a file the tests import (for example `server/src/app.js`, a model, `client/src/format.js` or a component file) has a syntax error, or was renamed or moved, or your code imports a package that is not in the starter `package.json`. The grader installs only those packages, so adding one to your `package.json` does not help. Run `bun test` locally before you push.
- `timeout` / `memory_limit_exceeded`: your code got stuck (an infinite loop, or a request that never sends a response) or used too much memory.
- Many tests fail with 500 errors: read the error that `bun test` prints above the failed test. Often a route still throws `Not implemented`, or a model field name was changed.
- A whole client test file fails: a component imports a name from `api.js` that does not exist.

## How to run

```bash
bun install          # installs server + client packages (one package.json at the root)
bun test             # runs the sample tests in tests/ (the first run downloads MongoDB, about 100 MB)
bun test tests/sample.test.js          # only the API samples
bun test tests/sample-client.test.jsx  # only the React samples
```

Run the app (optional, needs MongoDB running locally or an Atlas URI):

```bash
cp .env.example .env                          # then edit MONGO_URI and JWT_SECRET
bun --env-file=.env server/src/server.js      # API on http://localhost:5000
bun run dev:client                            # React app on http://localhost:5173
```

There is no signup page in the client. Create a user with `POST /api/auth/register` (Thunder Client, Postman or curl), then log in from the app. To make an admin, change the user's `role` to `"admin"` in MongoDB Compass.

## How to submit

1. Create a new **public** repository on GitHub and push this project to it.
2. Keep the same file names and folder structure. Do not rename exported functions, components or models.
3. Do not add npm packages. The grader uses its own copy of `package.json`.
4. Do not commit `node_modules` or `.env`.
5. Submit the repository URL on LamiCons. The grader deletes your `tests/` folder and runs the hidden tests.
