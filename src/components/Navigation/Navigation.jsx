import { Link, useNavigate } from "react-router-dom";

import "./Navigation.css";

function Navigation({
  cartCount = 0,
  isLoggedIn = false,
  isAdmin = false,
  onLogout,
}) {
  const navigate = useNavigate();

  function handleLogout() {
    onLogout();
    navigate("/login", { replace: true });
  }

  return (
    <nav
      className="navigation"
      aria-label="Main navigation"
    >
      <div className="navigation-content">
        <ul className="navigation-list navigation-main">
          <li>
            <Link to="/">Home</Link>
          </li>

          <li>
            <Link to="/products">Products</Link>
          </li>

          <li>
            <Link
              className="cart-link"
              to="/cart"
              aria-label={`Cart with ${cartCount} items`}
            >
              <span>Cart</span>
              <span className="cart-badge">
                {cartCount}
              </span>
            </Link>
          </li>

          <li>
            <Link to="/orders">Orders</Link>
          </li>

          {isAdmin && (
            <li>
              <Link className="admin-navigation-link" to="/admin">
                Admin Dashboard
              </Link>
            </li>
          )}
        </ul>

        <ul className="navigation-list navigation-account">
          {isLoggedIn ? (
            <>
              <li>
                <span className="signed-in-status">
                  Signed in
                </span>
              </li>

              <li>
                <button
                  className="navigation-logout"
                  type="button"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link to="/login">Login</Link>
              </li>

              <li>
                <Link to="/register">Register</Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}

export default Navigation;