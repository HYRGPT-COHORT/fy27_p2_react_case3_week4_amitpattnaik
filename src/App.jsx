import { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";

import {
  clearStoredAuthData,
  decodeAccessToken,
  getStoredAuthData,
  saveAuthData,
} from "./services/authService";
import {
  addCartItem,
  getCartSummary,
  removeCartItem,
  updateCartItem,
} from "./services/cartService";
import { getProducts } from "./services/productService";

import AdminRoute from "./components/AdminRoute/AdminRoute";
import Header from "./components/Header/Header";
import Navigation from "./components/Navigation/Navigation";
import Footer from "./components/Footer/Footer";

import AdminDashboard from "./pages/AdminDashboard/AdminDashboard";
import HomePage from "./pages/HomePage/HomePage";
import CartPage from "./pages/CartPage/CartPage";
import LoginPage from "./pages/LoginPage/LoginPage";
import ProductDetailsPage from "./pages/ProductDetailsPage/ProductDetailsPage";
import ProductPage from "./pages/ProductPage/ProductPage";
import RegisterPage from "./pages/RegisterPage/RegisterPage";
import CheckoutPage from "./pages/CheckoutPage/CheckoutPage";
import OrderHistoryPage from "./pages/OrderHistoryPage/OrderHistoryPage";

import "./App.css";

function App() {
  const [cartItems, setCartItems] = useState([]);
  const [authData, setAuthData] = useState(
    () => getStoredAuthData(),
  );
  const [isCartLoading, setIsCartLoading] = useState(false);
  const [cartLoadError, setCartLoadError] = useState("");

  function handleLogout() {
    clearStoredAuthData();
    setAuthData(null);
    setCartItems([]);
    setCartLoadError("");
  }

  useEffect(() => {
    if (!authData?.expiresAt) {
      return undefined;
    }

    const remainingTime =
      authData.expiresAt * 1000 - Date.now();

    if (remainingTime <= 0) {
      handleLogout();
      return undefined;
    }

    const timer = window.setTimeout(() => {
      handleLogout();
    }, remainingTime);

    return () => window.clearTimeout(timer);
  }, [authData?.expiresAt]);

  useEffect(() => {
    if (!authData?.access_token) {
      setCartItems([]);
      setCartLoadError("");
      return undefined;
    }

    let isCancelled = false;

    async function loadUserCart() {
      setIsCartLoading(true);
      setCartLoadError("");

      try {
        const [cartSummary, products] = await Promise.all([
          getCartSummary(authData),
          getProducts(),
        ]);

        if (isCancelled) {
          return;
        }

        const productsById = new Map(
          products.map((product) => [product.id, product]),
        );

        const loadedCartItems = cartSummary.items.map(
          (cartItem) => {
            const product = productsById.get(cartItem.id);

            return {
              ...cartItem,
              category: product?.category || "Product",
              quantity:
                product?.quantity ?? cartItem.cartQuantity,
            };
          },
        );

        setCartItems(loadedCartItems);
      } catch (error) {
        if (isCancelled) {
          return;
        }

        setCartItems([]);
        setCartLoadError(
          error instanceof Error
            ? error.message
            : "Unable to load your cart.",
        );
      } finally {
        if (!isCancelled) {
          setIsCartLoading(false);
        }
      }
    }

    loadUserCart();

    return () => {
      isCancelled = true;
    };
  }, [authData]);

  function handleLoginSuccess(loginData) {
    const tokenData = decodeAccessToken(
      loginData.access_token,
    );

    const nextAuthData = {
      ...loginData,
      ...tokenData,
    };

    saveAuthData(nextAuthData);
    setAuthData(nextAuthData);
  }

  async function handleAddToCart(product) {
    if (product.quantity === 0) {
      return false;
    }

    if (!authData?.access_token) {
      throw new Error(
        "Please log in before adding items to your cart.",
      );
    }

    const existingItem = cartItems.find(
      (item) => item.id === product.id,
    );

    if (
      existingItem &&
      existingItem.cartQuantity >= product.quantity
    ) {
      return false;
    }

    const cartItem = await addCartItem(
      authData,
      product.id,
      1,
    );

    setCartItems((currentItems) => {
      const itemAlreadyExists = currentItems.some(
        (item) => item.id === product.id,
      );

      if (itemAlreadyExists) {
        return currentItems.map((item) =>
          item.id === product.id
            ? {
              ...item,
              cartItemId: cartItem.cartItemId,
              cartQuantity: cartItem.cartQuantity,
            }
            : item,
        );
      }

      return [
        ...currentItems,
        {
          ...product,
          cartItemId: cartItem.cartItemId,
          cartQuantity: cartItem.cartQuantity,
        },
      ];
    });

    return true;
  }

  async function handleUpdateQuantity(item, newQuantity) {
    if (!authData?.access_token) {
      throw new Error(
        "Please log in before updating your cart.",
      );
    }

    const updatedCartItem = await updateCartItem(
      authData,
      item.cartItemId,
      newQuantity,
    );

    setCartItems((currentItems) =>
      currentItems.map((currentItem) =>
        currentItem.cartItemId === item.cartItemId
          ? {
            ...currentItem,
            cartQuantity: updatedCartItem.cartQuantity,
          }
          : currentItem,
      ),
    );
  }

  async function handleRemoveItem(cartItemId) {
    if (!authData?.access_token) {
      throw new Error(
        "Please log in before removing cart items.",
      );
    }

    await removeCartItem(authData, cartItemId);

    setCartItems((currentItems) =>
      currentItems.filter(
        (item) => item.cartItemId !== cartItemId,
      ),
    );
  }

  function handleOrderPlaced() {
    setCartItems([]);
  }

  const cartCount = cartItems.reduce(
    (total, item) => total + item.cartQuantity,
    0,
  );

  const isLoggedIn = Boolean(authData?.access_token);
  const isAdmin = authData?.role === "admin";

  return (
    <div className="app">
      <Header />

      <Navigation
        cartCount={cartCount}
        isLoggedIn={isLoggedIn}
        isAdmin={isAdmin}
        onLogout={handleLogout}
      />

      <main className="main-content">
        <Routes>
          <Route
            path="/"
            element={<HomePage />}
          />

          <Route
            path="/products"
            element={
              <ProductPage
                isLoggedIn={isLoggedIn}
                onAddToCart={handleAddToCart}
              />
            }
          />

          <Route
            path="/products/:productId"
            element={
              <ProductDetailsPage
                isLoggedIn={isLoggedIn}
                onAddToCart={handleAddToCart}
              />
            }
          />

          <Route
            path="/cart"
            element={
              <CartPage
                cartItems={cartItems}
                isCartLoading={isCartLoading}
                cartLoadError={cartLoadError}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
              />
            }
          />

          <Route
            path="/checkout"
            element={
              <CheckoutPage
                cartItems={cartItems}
                authData={authData}
                onOrderPlaced={handleOrderPlaced}
              />
            }
          />

          <Route
            path="/orders"
            element={
              <OrderHistoryPage
                authData={authData}
              />
            }
          />

          <Route
            path="/register"
            element={<RegisterPage />}
          />

          <Route
            path="/login"
            element={
              <LoginPage
                onLoginSuccess={handleLoginSuccess}
              />
            }
          />

          <Route element={<AdminRoute authData={authData} />}>
            <Route
              path="/admin"
              element={<AdminDashboard authData={authData} />}
            />
          </Route>
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;