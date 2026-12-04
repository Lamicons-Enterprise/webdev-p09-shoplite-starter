// A few sample tests (a copy of some hidden tests). The grader deletes this folder
// and uses the full hidden test set, so passing these does not mean you pass everything.
import { describe, test, expect, beforeAll, afterAll, beforeEach } from "bun:test";
import request from "supertest";
import bcrypt from "bcryptjs";
import { app } from "../server/src/app.js";
import { User } from "../server/src/models/User.js";
import { Product } from "../server/src/models/Product.js";
import { startDb, stopDb, clearDb, createUser, seedProducts, auth } from "./api/helpers.js";

beforeAll(startDb, 120_000);
afterAll(stopDb);
beforeEach(clearDb);

describe("Sample API tests", () => {
  test("POST /api/auth/register creates a user, returns 201 with token and user, and stores a bcrypt hash", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Riya Sharma", email: "riya@example.com", password: "secret123" });
    expect(res.status).toBe(201);
    expect(typeof res.body.token).toBe("string");
    expect(res.body.user).toMatchObject({ name: "Riya Sharma", email: "riya@example.com", role: "user" });
    expect(res.body.user.password).toBeUndefined();
    const saved = await User.findOne({ email: "riya@example.com" });
    expect(await bcrypt.compare("secret123", saved.password)).toBe(true);
  });

  test("GET /api/products filters by category and inStock=true", async () => {
    await seedProducts();
    const res = await request(app).get("/api/products?category=electronics&inStock=true");
    expect(res.status).toBe(200);
    expect(res.body.products.map((p) => p.name).toSorted()).toEqual(["Smart Phone", "Wireless Mouse"]);
    expect(res.body.total).toBe(2);
  });

  test("POST /api/products returns 403 for a normal user", async () => {
    await seedProducts();
    const { token } = await createUser({ role: "user" });
    const res = await request(app)
      .post("/api/products")
      .set(auth(token))
      .send({ name: "Desk Lamp", category: "home", price: 89900, stock: 7 });
    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: { message: "Admin only" } });
    expect(await Product.countDocuments()).toBe(5);
  });
});
