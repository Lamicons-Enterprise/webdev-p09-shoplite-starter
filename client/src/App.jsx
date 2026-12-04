import { useState } from "react";
import { Link, Route, Routes, useNavigate } from "react-router";
import ProductList from "./components/ProductList.jsx";
import Cart from "./components/Cart.jsx";
import LoginForm from "./components/LoginForm.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { TOKEN_KEY } from "./api.js";

const USER_KEY = "shoplite_user";

function readUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(readUser);
  const navigate = useNavigate();

  function handleLogin({ token, user }) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    setUser(user);
    navigate("/");
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
    navigate("/login");
  }

  return (
    <>
      <header>
        <strong>ShopLite</strong>
        <nav>
          <Link to="/">Products</Link>
          <Link to="/cart">Cart</Link>
        </nav>
        {user ? (
          <>
            <span>Hi, {user.name}</span>
            <button onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <Link to="/login">Log in</Link>
        )}
      </header>
      <main>
        <Routes>
          <Route path="/" element={<ProductList />} />
          <Route path="/login" element={<LoginForm onLogin={handleLogin} />} />
          <Route
            path="/cart"
            element={
              <ProtectedRoute user={user}>
                <Cart />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<p>Page not found</p>} />
        </Routes>
      </main>
    </>
  );
}
