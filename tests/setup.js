// Preloaded by bunfig.toml before every test file.
import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { afterEach, mock } from "bun:test";
import { existsSync } from "node:fs";

// The grader mounts a shared, writable cache at /cache. Keeping the mongod binary there means it is
// downloaded once per grader machine, not once per submission. Locally this folder does not exist,
// so mongodb-memory-server uses its normal cache.
if (existsSync("/cache") && !process.env.MONGOMS_DOWNLOAD_DIR) {
  process.env.MONGOMS_DOWNLOAD_DIR = "/cache/mongodb-binaries";
}


process.env.JWT_SECRET = "test-secret";
process.env.NODE_ENV = "test";
process.env.SUPPRESS_JEST_WARNINGS = "true"; // mongoose warns about the fake DOM otherwise

// 1. A fake browser (window, document, localStorage) for the React tests.
GlobalRegistrator.register({ url: "http://localhost:3000/" });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// 2. Replace client/src/api.js with fake functions. Client tests import
//    "../../client/src/api.js" and get these mocks, then choose what each one returns.
export const apiMock = {
  login: mock(),
  register: mock(),
  getProducts: mock(),
  getCart: mock(),
  addToCart: mock(),
  updateCartItem: mock(),
  removeFromCart: mock(),
  placeOrder: mock(),
  getOrders: mock(),
  TOKEN_KEY: "shoplite_token",
};
mock.module(new URL("../client/src/api.js", import.meta.url).pathname, () => apiMock);

// Testing Library must be loaded after the fake DOM exists.
const { cleanup } = await import("@testing-library/react");
afterEach(() => {
  cleanup();
});
