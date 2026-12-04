// Sample React tests (a copy of some hidden tests). The api module is replaced
// with fake functions in tests/setup.js.
import { describe, test, expect, beforeEach, mock } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router";
import { formatPrice } from "../client/src/format.js";
import ProductCard from "../client/src/components/ProductCard.jsx";
import ProtectedRoute from "../client/src/components/ProtectedRoute.jsx";
import { resetApi, phone } from "./client/fixtures.js";

beforeEach(resetApi);

describe("Sample client tests", () => {
  test("formatPrice formats paise as rupees with Indian digit grouping and two decimals", () => {
    expect(formatPrice(129900)).toBe("₹1,299.00");
    expect(formatPrice(12345678)).toBe("₹1,23,456.78");
    expect(formatPrice(5)).toBe("₹0.05");
  });

  test("ProductCard calls onAdd with the product on Add to cart", async () => {
    const user = userEvent.setup();
    const onAdd = mock();
    render(<ProductCard product={phone} onAdd={onAdd} />);
    expect(screen.getByRole("heading", { level: 3, name: "Smart Phone" })).toBeTruthy();
    expect(screen.getByText("₹12,999.00")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Add to cart" }));
    expect(onAdd).toHaveBeenCalledWith(phone);
  });

  test("ProtectedRoute redirects to /login when there is no user", () => {
    render(
      <MemoryRouter initialEntries={["/cart"]}>
        <Routes>
          <Route path="/login" element={<p>Login page</p>} />
          <Route
            path="/cart"
            element={
              <ProtectedRoute user={null}>
                <p>My cart page</p>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText("Login page")).toBeTruthy();
  });
});
