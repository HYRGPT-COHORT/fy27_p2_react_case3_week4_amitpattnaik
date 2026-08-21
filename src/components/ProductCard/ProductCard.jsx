import { useState } from "react";
import { Link } from "react-router-dom";

import "./ProductCard.css";

function ProductCard({ product, onAddToCart }) {
  const [isAdding, setIsAdding] = useState(false);

  const isOutOfStock = product.quantity === 0;

  async function handleAddToCart() {
    setIsAdding(true);

    try {
      await onAddToCart(product);
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <article className="product-card">
      <ProductImage product={product} />

      <div className="product-card-top">
        <span className="product-category">
          {product.category}
        </span>

        <span className={isOutOfStock ? "stock-out" : "stock-in"}>
          {isOutOfStock ? "Out of Stock" : "In Stock"}
        </span>
      </div>

      <h2>{product.name}</h2>

      <p className="product-description">
        {product.description}
      </p>

      <p className="product-price">
        ${product.price.toFixed(2)}
      </p>

      <p className="product-quantity">
        {isOutOfStock
          ? "Currently unavailable"
          : `${product.quantity} units available`}
      </p>

      <div className="product-card-actions">
        <button
          className="primary-button"
          type="button"
          disabled={isOutOfStock || isAdding}
          onClick={handleAddToCart}
        >
          {isOutOfStock
            ? "Out of Stock"
            : isAdding
              ? "Adding..."
              : "Add to Cart"}
        </button>

        <Link
          className="secondary-button product-details-link"
          to={`/products/${product.id}`}
        >
          View Details
        </Link>
      </div>
    </article>
  );
}

function ProductImage({ product }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  if (!product.url || hasError) {
    return (
      <div className="product-image-fallback">
        Image unavailable
      </div>
    );
  }

  return (
    <div className="product-image-wrapper">
      {!isLoaded && (
        <div
          className="product-image-skeleton"
          aria-hidden="true"
        />
      )}

      <img
        src={product.url}
        alt={product.name}
        className={
          isLoaded
            ? "product-image product-image--visible"
            : "product-image"
        }
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
      />
    </div>
  );
}

export default ProductCard;