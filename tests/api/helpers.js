// Shared helpers for the API tests: an in-memory MongoDB, seed data and tokens.
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { MongoMemoryServer } from "mongodb-memory-server";
import { User } from "../../server/src/models/User.js";
import { Product } from "../../server/src/models/Product.js";

let mongod;

export async function startDb() {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
}

export async function stopDb() {
  await mongoose.disconnect();
  await mongod?.stop();
}

export async function clearDb() {
  const collections = await mongoose.connection.db.collections();
  for (const c of collections) await c.deleteMany({});
}

let userCount = 0;
// Creates a user straight in the database (password "secret123") and returns { user, token }
export async function createUser({ role = "user", name } = {}) {
  userCount += 1;
  const user = await User.create({
    name: name ?? `Test User ${userCount}`,
    email: `user${userCount}_${Date.now()}@example.com`,
    password: await bcrypt.hash("secret123", 4),
    role,
  });
  return { user, token: tokenFor(user) };
}

// A token exactly like the one the server must create: payload { sub, role }
export function tokenFor(user) {
  return jwt.sign({ sub: String(user._id), role: user.role }, "test-secret", { expiresIn: "1h" });
}

export const auth = (token) => ({ Authorization: `Bearer ${token}` });

// Seed products. createdAt is set so that "newest first" order is fixed.
export async function seedProducts() {
  const base = Date.parse("2026-01-01T00:00:00Z");
  const rows = [
    { name: "Wireless Mouse", category: "electronics", price: 59900, stock: 10 },
    { name: "Phone Stand", category: "electronics", price: 24900, stock: 0 },
    { name: "Clean Code", category: "books", price: 45000, stock: 5 },
    { name: "Cotton T-Shirt", category: "fashion", price: 39900, stock: 20 },
    { name: "Smart Phone", category: "electronics", price: 1299900, stock: 3 },
  ];
  await Product.collection.insertMany(
    rows.map((row, i) => ({
      ...row,
      description: "",
      createdAt: new Date(base + i * 60_000),
      updatedAt: new Date(base + i * 60_000),
      __v: 0,
    }))
  );
  const products = await Product.find().sort({ createdAt: 1 });
  return Object.fromEntries(products.map((p) => [p.name, p]));
}
