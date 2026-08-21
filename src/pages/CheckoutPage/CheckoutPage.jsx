import { useState } from "react";
import { Link } from "react-router-dom";

import { checkoutOrder } from "../../services/orderService";

import "./CheckoutPage.css";

function formatPaymentMethod(paymentMethod) {
  return paymentMethod === "cash"
    ? "Cash on Delivery"
    : "UPI";
}

function CheckoutPage({
  cartItems,
  authData,
  onOrderPlaced,
}) {
  const [paymentMethod, setPaymentMethod] =
    useState("cash");
  const [placedOrder, setPlacedOrder] = useState(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const itemCount = cartItems.reduce(
    (total, item) => total + item.cartQuantity,
    0,
  );

  const totalAmount = cartItems.reduce(
    (total, item) => total + item.price * item.cartQuantity,
    0,
  );

  function handlePaymentChange(event) {
    setPaymentMethod(event.target.value);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const order = await checkoutOrder(
        authData,
        paymentMethod,
      );

      setPlacedOrder(order);
      onOrderPlaced();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to place the order.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (placedOrder) {
    return (
      <section className="checkout-page">
        <div className="checkout-card checkout-success-card">
          <p className="eyebrow">Order confirmation</p>

          <h1>Order placed successfully</h1>

          <p className="checkout-description">
            Your order has been created successfully.
          </p>

          <div className="order-confirmation">
            <p>
              Order number:
              <strong> #{placedOrder.order_id}</strong>
            </p>

            <p>
              Payment:
              <strong>
                {" "}
                {formatPaymentMethod(
                  placedOrder.payment_method,
                )}
              </strong>
            </p>

            <p>
              Total:
              <strong>
                ${placedOrder.total_amount.toFixed(2)}
              </strong>
            </p>
          </div>

          <div className="checkout-actions">
            <Link className="primary-button" to="/orders">
              View Orders
            </Link>

            <Link
              className="secondary-button"
              to="/products"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (cartItems.length === 0) {
    return (
      <section className="checkout-page">
        <div className="checkout-card">
          <p className="eyebrow">Checkout</p>

          <h1>Your cart is empty</h1>

          <p className="checkout-description">
            Add a product before continuing to checkout.
          </p>

          <Link className="primary-button" to="/products">
            Browse Products
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-page">
      <div className="checkout-heading">
        <div>
          <p className="eyebrow">Complete your purchase</p>

          <h1>Checkout</h1>

          <p className="checkout-description">
            Review your items and choose a payment method.
          </p>
        </div>

        <Link className="secondary-button" to="/cart">
          Back to Cart
        </Link>
      </div>

      <div className="checkout-layout">
        <div className="checkout-card">
          <h2>Order Review</h2>

          <div className="checkout-items">
            {cartItems.map((item) => (
              <div
                className="checkout-item"
                key={item.cartItemId || item.id}
              >
                <div>
                  <h3>{item.name}</h3>

                  <p>
                    {item.cartQuantity} × $
                    {item.price.toFixed(2)}
                  </p>
                </div>

                <strong>
                  $
                  {(
                    item.price * item.cartQuantity
                  ).toFixed(2)}
                </strong>
              </div>
            ))}
          </div>
        </div>

        <div className="checkout-card">
          <h2>Payment Method</h2>

          <form onSubmit={handleSubmit}>
            <fieldset className="payment-options">
              <legend>Select a payment method</legend>

              <label className="payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cash"
                  checked={paymentMethod === "cash"}
                  onChange={handlePaymentChange}
                />

                <span>Cash on Delivery</span>
              </label>

              <label className="payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="upi"
                  checked={paymentMethod === "upi"}
                  onChange={handlePaymentChange}
                />

                <span>UPI</span>
              </label>
            </fieldset>

            <div className="checkout-total">
              <p>
                Items: <strong>{itemCount}</strong>
              </p>

              <p>
                Total:
                <strong>
                  ${totalAmount.toFixed(2)}
                </strong>
              </p>
            </div>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="primary-button checkout-button"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Placing Order..."
                : "Place Order"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default CheckoutPage;