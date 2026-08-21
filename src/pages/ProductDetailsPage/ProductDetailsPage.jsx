import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { getProductById } from "../../services/productService";

import "./ProductDetailsPage.css";

function ProductDetailsPage({
  isLoggedIn,
  onAddToCart,
}) {
  const { productId } = useParams();

  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] =
    useState("success");
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      setIsLoading(true);
      setProduct(null);
      setError("");
      setMessage("");
      setImgLoaded(false);
      setImgError(false);

      try {
        const productData = await getProductById(productId);
        setProduct(productData);
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load product.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadProduct();
  }, [productId]);

  useEffect(() => {
    if (!message) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setMessage("");
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [message]);

  async function handleAddToCart() {
    if (!isLoggedIn) {
      setMessageType("error");
      setMessage(
        "Please log in before adding items to your cart.",
      );
      return;
    }

    try {
      const wasAdded = await onAddToCart(product);

      setMessageType(wasAdded ? "success" : "error");
      setMessage(
        wasAdded
          ? `${product.name} was added to your cart.`
          : `${product.name} could not be added to your cart.`,
      );
    } catch (addError) {
      setMessageType("error");
      setMessage(
        addError instanceof Error
          ? addError.message
          : "Unable to add the product.",
      );
    }
  }

  if (isLoading) {
    return (
      <section className="product-details-page">
        <div className="product-details-state">
          <p className="eyebrow">Product information</p>
          <h1>Loading product...</h1>
          <p>Please wait while we load the product.</p>
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="product-details-page">
        <div className="product-details-state product-details-error">
          <p className="eyebrow">Product information</p>
          <h1>Unable to load product</h1>

          <p className="details-error-message" role="alert">
            {error || "The product does not exist."}
          </p>

          <Link
            className="secondary-button"
            to="/products"
          >
            Back to Products
          </Link>
        </div>
      </section>
    );
  }

  const isOutOfStock = product.quantity === 0;

  return (
    <section className="product-details-page">
      <Link
        className="secondary-button details-back-link"
        to="/products"
      >
        ← Back to Products
      </Link>

      <div className="product-details-card">
        <div className="details-image-area">
          {!product.url || imgError ? (
            <div className="details-image-fallback">
              Image unavailable
            </div>
          ) : (
            <div className="details-image-wrapper">
              {!imgLoaded && (
                <div
                  className="details-image-skeleton"
                  aria-hidden="true"
                />
              )}

              <img
                src={product.url}
                alt={product.name}
                className={
                  imgLoaded
                    ? "details-image details-image--visible"
                    : "details-image"
                }
                onLoad={() => setImgLoaded(true)}
                onError={() => setImgError(true)}
              />
            </div>
          )}
        </div>

        <div className="product-details-info">
          <span className="product-category">
            {product.category}
          </span>

          <h1>{product.name}</h1>

          <p className="product-description">
            {product.description}
          </p>

          <p className="product-price">
            ${product.price.toFixed(2)}
          </p>

          <p
            className={
              isOutOfStock ? "stock-out" : "stock-in"
            }
          >
            {isOutOfStock
              ? "Currently unavailable"
              : `${product.quantity} units available`}
          </p>

          {message && (
            <p
              className={
                messageType === "success"
                  ? "cart-notification"
                  : "form-error"
              }
              role="status"
              aria-live="polite"
            >
              {message}
            </p>
          )}

          <button
            className="primary-button"
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
          >
            {isOutOfStock ? "Out of Stock" : "Add to Cart"}
          </button>
        </div>
      </div>
    </section>
  );
}

export default ProductDetailsPage;