import { useState } from "react";
import { Link } from "react-router-dom";

import "./CartPage.css";

function CartPage({
  cartItems,
  isCartLoading,
  cartLoadError,
  onUpdateQuantity,
  onRemoveItem,
}) {
  const [quantityError, setQuantityError] = useState("");
  const [removeError, setRemoveError] = useState("");
  const [updatingCartItemId, setUpdatingCartItemId] =
    useState(null);
  const [removingCartItemId, setRemovingCartItemId] =
    useState(null);

  const itemCount = cartItems.reduce(
    (total, item) => total + item.cartQuantity,
    0,
  );

  const totalAmount = cartItems.reduce(
    (total, item) => total + item.price * item.cartQuantity,
    0,
  );

  async function handleQuantityChange(item, event) {
    const newQuantity = Number(event.target.value);

    if (!Number.isInteger(newQuantity) || newQuantity < 1) {
      setQuantityError(
        "Quantity must be a positive whole number.",
      );
      return;
    }

    if (newQuantity > item.quantity) {
      setQuantityError(
        `${item.name} has only ${item.quantity} units available.`,
      );
      return;
    }

    setQuantityError("");
    setUpdatingCartItemId(item.cartItemId);

    try {
      await onUpdateQuantity(item, newQuantity);
    } catch (error) {
      setQuantityError(
        error instanceof Error
          ? error.message
          : "Unable to update the cart item.",
      );
    } finally {
      setUpdatingCartItemId(null);
    }
  }

  async function handleRemoveItem(item) {
    if (!item.cartItemId) {
      setRemoveError(
        "This cart item does not have a valid cart ID.",
      );
      return;
    }

    setRemovingCartItemId(item.cartItemId);
    setRemoveError("");

    try {
      await onRemoveItem(item.cartItemId);
    } catch (error) {
      setRemoveError(
        error instanceof Error
          ? error.message
          : "Unable to remove the cart item.",
      );
    } finally {
      setRemovingCartItemId(null);
    }
  }

  if (isCartLoading) {
    return (
      <section className="cart-page">
        <div className="cart-state-card">
          <p className="eyebrow">Your shopping cart</p>
          <h1>Loading your cart...</h1>
          <p>
            Please wait while we retrieve your saved items.
          </p>
        </div>
      </section>
    );
  }

  if (cartLoadError) {
    return (
      <section className="cart-page">
        <div className="cart-state-card cart-error-card">
          <p className="eyebrow">Your shopping cart</p>
          <h1>Unable to load your cart</h1>

          <p className="cart-error-message" role="alert">
            {cartLoadError}
          </p>

          <Link className="secondary-button" to="/products">
            Continue Shopping
          </Link>
        </div>
      </section>
    );
  }

  if (cartItems.length === 0) {
    return (
      <section className="cart-page">
        <div className="cart-state-card">
          <p className="eyebrow">Your shopping cart</p>
          <h1>Your cart is empty</h1>

          <p>
            Add a product before proceeding to checkout.
          </p>

          <Link className="primary-button" to="/products">
            Browse Products
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-page">
      <div className="cart-heading">
        <div>
          <p className="eyebrow">Your shopping cart</p>
          <h1>Cart</h1>
          <p className="cart-heading-description">
            Review your items before checkout.
          </p>
        </div>

        <Link className="secondary-button" to="/products">
          Continue Shopping
        </Link>
      </div>

      <div className="cart-overview">
        <span>{itemCount} item(s) in your cart</span>
        <span className="cart-overview-total">
          ${totalAmount.toFixed(2)}
        </span>
      </div>

      {quantityError && (
        <p className="cart-alert" role="alert">
          {quantityError}
        </p>
      )}

      {removeError && (
        <p className="cart-alert" role="alert">
          {removeError}
        </p>
      )}

      <div className="cart-layout">
        <div className="cart-items">
          {cartItems.map((item) => (
            <article
              className="cart-item"
              key={item.cartItemId}
            >
              <div className="cart-item-info">
                <p className="cart-item-category">
                  {item.category}
                </p>

                <h2>{item.name}</h2>

                <p className="cart-item-price">
                  ${item.price.toFixed(2)} per item
                </p>

                <p className="cart-item-subtotal">
                  Subtotal:{" "}
                  <strong>
                    $
                    {(
                      item.price * item.cartQuantity
                    ).toFixed(2)}
                  </strong>
                </p>
              </div>

              <div className="cart-item-actions">
                <label
                  className="quantity-label"
                  htmlFor={`quantity-${item.cartItemId}`}
                >
                  Quantity
                </label>

                <input
                  id={`quantity-${item.cartItemId}`}
                  className="quantity-input"
                  type="number"
                  min="1"
                  max={item.quantity}
                  value={item.cartQuantity}
                  disabled={
                    updatingCartItemId === item.cartItemId
                  }
                  onChange={(event) =>
                    handleQuantityChange(item, event)
                  }
                />

                <button
                  className="remove-button"
                  type="button"
                  disabled={
                    removingCartItemId === item.cartItemId
                  }
                  onClick={() => handleRemoveItem(item)}
                >
                  {removingCartItemId === item.cartItemId
                    ? "Removing..."
                    : "Remove"}
                </button>
              </div>
            </article>
          ))}
        </div>

        <aside className="cart-summary">
          <div className="cart-summary-heading">
            <p className="eyebrow">Summary</p>
            <h2>Order Summary</h2>
          </div>

          <div className="summary-row">
            <span>Items</span>
            <strong>{itemCount}</strong>
          </div>

          <div className="summary-row summary-total">
            <span>Total</span>
            <strong>${totalAmount.toFixed(2)}</strong>
          </div>

          <Link
            className="primary-button checkout-link"
            to="/checkout"
          >
            Proceed to Checkout
          </Link>

          <p className="summary-note">
            Taxes and delivery charges are calculated at checkout.
          </p>
        </aside>
      </div>
    </section>
  );
}

export default CartPage;