import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  getOrderDetails,
  getOrderHistory,
} from "../../services/orderService";

import "./OrderHistoryPage.css";

function formatPaymentMethod(paymentMethod) {
  return paymentMethod === "cash"
    ? "Cash on Delivery"
    : "UPI";
}

function formatOrderDate(orderDate) {
  return new Date(orderDate).toLocaleDateString();
}

function OrderHistoryPage({ authData }) {
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] =
    useState(null);
  const [selectedOrderDetails, setSelectedOrderDetails] =
    useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingDetailsId, setLoadingDetailsId] =
    useState(null);
  const [error, setError] = useState("");
  const [detailsError, setDetailsError] =
    useState("");

  useEffect(() => {
    let isCancelled = false;

    async function loadOrderHistory() {
      if (!authData?.access_token) {
        setOrders([]);
        setError("Please log in to view your orders.");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        const orderData = await getOrderHistory(authData);

        if (!isCancelled) {
          setOrders(orderData);
        }
      } catch (loadError) {
        if (!isCancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load your order history.",
          );
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    loadOrderHistory();

    return () => {
      isCancelled = true;
    };
  }, [authData?.access_token, authData?.userId]);

  async function toggleOrderDetails(orderId) {
    if (selectedOrderId === orderId) {
      setSelectedOrderId(null);
      setSelectedOrderDetails(null);
      setDetailsError("");
      return;
    }

    setSelectedOrderId(orderId);
    setSelectedOrderDetails(null);
    setDetailsError("");
    setLoadingDetailsId(orderId);

    try {
      const details = await getOrderDetails(
        authData,
        orderId,
      );

      setSelectedOrderDetails(details);
    } catch (detailsLoadError) {
      setDetailsError(
        detailsLoadError instanceof Error
          ? detailsLoadError.message
          : "Unable to load the order details.",
      );
    } finally {
      setLoadingDetailsId(null);
    }
  }

  if (isLoading) {
    return (
      <section className="order-history-page">
        <div className="empty-orders-card">
          <p className="eyebrow">Your orders</p>
          <h1>Loading your orders...</h1>
          <p>Please wait while we retrieve your order history.</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="order-history-page">
        <div className="empty-orders-card">
          <p className="eyebrow">Your orders</p>
          <h1>Unable to load orders</h1>
          <p className="form-error">{error}</p>

          <Link className="secondary-button" to="/login">
            Go to Login
          </Link>
        </div>
      </section>
    );
  }

  if (orders.length === 0) {
    return (
      <section className="order-history-page">
        <div className="empty-orders-card">
          <p className="eyebrow">Your orders</p>
          <h1>No orders found.</h1>
          <p>You have not placed any orders yet.</p>

          <Link className="primary-button" to="/products">
            Browse Products
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="order-history-page">
      <div className="order-history-heading">
        <p className="eyebrow">Your previous purchases</p>
        <h1>Order History</h1>
        <p>
          Review your past orders and order details.
        </p>
      </div>

      <div className="orders-list">
        {orders.map((order) => {
          const isDetailsVisible =
            selectedOrderId === order.order_id;

          const isDetailsLoading =
            loadingDetailsId === order.order_id;

          return (
            <article
              className="order-card"
              key={order.order_id}
            >
              <div className="order-summary">
                <div>
                  <p className="order-label">
                    Order number
                  </p>
                  <h2>#{order.order_id}</h2>
                </div>

                <div>
                  <p className="order-label">Order date</p>
                  <p>{formatOrderDate(order.order_date)}</p>
                </div>

                <div>
                  <p className="order-label">Payment</p>
                  <p>
                    {formatPaymentMethod(
                      order.payment_method,
                    )}
                  </p>
                </div>

                <div>
                  <p className="order-label">Total</p>
                  <p className="order-total">
                    ${order.total_amount.toFixed(2)}
                  </p>
                </div>
              </div>

              <button
                className="secondary-button"
                type="button"
                disabled={isDetailsLoading}
                onClick={() =>
                  toggleOrderDetails(order.order_id)
                }
              >
                {isDetailsLoading
                  ? "Loading..."
                  : isDetailsVisible
                    ? "Hide Details"
                    : "View Details"}
              </button>

              {isDetailsVisible && (
                <div className="order-details">
                  <h3>Order Details</h3>

                  {detailsError && (
                    <p className="form-error">
                      {detailsError}
                    </p>
                  )}

                  {isDetailsLoading && (
                    <p className="order-loading">
                      Loading order details...
                    </p>
                  )}

                  {selectedOrderDetails?.items?.map(
                    (item) => (
                      <div
                        className="order-detail-row"
                        key={item.details_id}
                      >
                        <div>
                          <strong>
                            {item.product_name}
                          </strong>

                          <p>
                            {item.quantity} × $
                            {item.price.toFixed(2)}
                          </p>
                        </div>

                        <strong>
                          ${item.subtotal.toFixed(2)}
                        </strong>
                      </div>
                    ),
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default OrderHistoryPage;