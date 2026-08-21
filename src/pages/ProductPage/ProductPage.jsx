import { useEffect, useState } from "react";
import ProductCard from "../../components/ProductCard/ProductCard";
import { getProducts, searchProducts } from "../../services/productService";
import "./ProductPage.css";

function ProductPage({ onAddToCart, isLoggedIn }) {
  const [allProducts, setAllProducts] = useState([]);
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState("");

  // ── all effects and handlers unchanged ──
  useEffect(() => {
    async function loadProducts() {
      try {
        const productData = await getProducts();
        setAllProducts(productData);
        setProducts(productData);
        const categoryMap = {};
        productData.forEach((product) => {
          if (product.categoryId !== undefined && product.categoryId !== null) {
            categoryMap[product.categoryId] = {
              id: product.categoryId,
              name: product.category,
            };
          }
        });
        setCategories(Object.values(categoryMap));
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Unable to load products.");
      } finally {
        setIsLoading(false);
      }
    }
    loadProducts();
  }, []);

  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(() => setMessage(""), 3000);
    return () => window.clearTimeout(timer);
  }, [message]);

  const searchValue = searchTerm.trim().toLowerCase();
  const visibleProducts = products.filter((product) => {
    const matchesText =
      !searchValue ||
      product.name.toLowerCase().includes(searchValue) ||
      product.category.toLowerCase().includes(searchValue);
    const matchesCategory =
      !selectedCategory || String(product.categoryId) === String(selectedCategory);
    return matchesText && matchesCategory;
  });


  const inStockProducts = visibleProducts.filter((p) => p.quantity > 0);
  const outOfStockProducts = visibleProducts.filter((p) => p.quantity === 0);

  async function handleDatabaseSearch(event) {
    event.preventDefault();
    if (!searchTerm.trim() && !selectedCategory) {
      setProducts(allProducts);
      setError("");
      return;
    }
    setIsSearching(true);
    setError("");
    setMessage("");
    try {
      const searchResults = await searchProducts(searchTerm, selectedCategory);
      setProducts(searchResults);
    } catch (searchError) {
      setProducts([]);
      setError(searchError instanceof Error ? searchError.message : "Unable to search products.");
    } finally {
      setIsSearching(false);
    }
  }

  function handleClearSearch() {
    setSearchTerm("");
    setSelectedCategory("");
    setProducts(allProducts);
    setError("");
    setMessage("");
  }

  async function handleAddToCart(product) {
    if (!isLoggedIn) {
      setMessageType("error");
      setMessage("Please log in before adding items to your cart.");
      return;
    }
    setMessage("");
    try {
      const wasAdded = await onAddToCart(product);
      setMessageType(wasAdded ? "success" : "error");
      setMessage(
        wasAdded
          ? `${product.name} was added to your cart.`
          : `${product.name} could not be added to your cart.`
      );
    } catch (addError) {
      setMessageType("error");
      setMessage(addError instanceof Error ? addError.message : "Unable to add the product to your cart.");
    }
  }

  if (isLoading) {
    return (
      <section className="products-page">
        <p className="eyebrow">Explore our collection</p>
        <h1>Products</h1>
        <p className="loading-message">Loading products...</p>
      </section>
    );
  }

  if (error && products.length === 0) {
    return (
      <section className="products-page">
        <p className="eyebrow">Explore our collection</p>
        <h1>Products</h1>
        <p className="form-error">{error}</p>
      </section>
    );
  }

  return (
    <section className="products-page">
      <div className="products-heading">
        <div>
          <p className="eyebrow">Explore our collection</p>
          <h1>Products</h1>
          <p className="products-introduction">Search by name or category.</p>
        </div>

        <form className="product-search-form" onSubmit={handleDatabaseSearch}>
          <div className="search-field">
            <label htmlFor="product-search">Product name</label>
            <input
              id="product-search"
              type="search"
              value={searchTerm}
              onChange={(event) => { setSearchTerm(event.target.value); setMessage(""); }}
              placeholder="Search by name"
            />
          </div>

          <div className="category-field">
            <label htmlFor="category-search">Category</label>
            <select
              id="category-search"
              value={selectedCategory}
              onChange={(event) => { setSelectedCategory(event.target.value); setMessage(""); }}
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>

          <div className="search-actions">
            <button className="primary-button" type="submit" disabled={isSearching}>
              {isSearching ? "Searching..." : "Search"}
            </button>
            <button className="secondary-button" type="button" onClick={handleClearSearch} disabled={isSearching}>
              Clear
            </button>
          </div>
        </form>
      </div>

      {error && <p className="form-error">{error}</p>}

      {message && (
        <p
          className={messageType === "success" ? "cart-notification" : "form-error"}
          role="status"
          aria-live="polite"
        >
          {message}
        </p>
      )}

      {visibleProducts.length === 0 ? (
        <p className="empty-message">No products match your search.</p>
      ) : (
        <>
        
          {inStockProducts.length > 0 && (
            <div className="products-section">
              <h2 className="section-heading section-heading--in-stock">
                Available Products
                <span className="section-count">{inStockProducts.length}</span>
              </h2>
              <div className="product-grid">
                {inStockProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            </div>
          )}

          {outOfStockProducts.length > 0 && (
            <div className="products-section products-section--oos">
              <h2 className="section-heading section-heading--out-of-stock">
                Out of Stock
                <span className="section-count">{outOfStockProducts.length}</span>
              </h2>
              <div className="product-grid product-grid--oos">
                {outOfStockProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default ProductPage;