import { useEffect, useState } from "react";

import {
  createAdminCategory,
  createAdminProduct,
  deleteAdminProduct,
  getAdminCategories,
  getAdminOrders,
  getAdminProducts,
  updateAdminCategory,
  updateAdminProductQuantity,
} from "../../services/adminService";

import "./AdminDashboard.css";

const initialProductForm = {
  product_name: "",
  description: "",
  price: "",
  quantity: "",
  url: "",
  category_id: "",
};

function formatDate(orderDate) {
  return new Date(orderDate).toLocaleDateString();
}

function AdminDashboard({ authData }) {
  const [activeSection, setActiveSection] =
    useState("products");
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [productForm, setProductForm] = useState(
    initialProductForm,
  );
  const [productQuantities, setProductQuantities] =
    useState({});
  const [categoryName, setCategoryName] = useState("");
  const [editingCategoryId, setEditingCategoryId] =
    useState(null);
  const [categoryDraft, setCategoryDraft] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadDashboardData() {
      setIsLoading(true);
      setError("");

      try {
        const [
          productData,
          categoryData,
          orderData,
        ] = await Promise.all([
          getAdminProducts(authData),
          getAdminCategories(),
          getAdminOrders(authData),
        ]);

        setProducts(productData);
        setCategories(categoryData);
        setOrders(orderData);

        const quantityMap = {};

        productData.forEach((product) => {
          quantityMap[product.id] = product.quantity;
        });

        setProductQuantities(quantityMap);
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load admin data.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadDashboardData();
  }, [authData]);

  function showSuccess(message) {
    setSuccess(message);
    setError("");
  }

  function showError(actionError) {
    setError(
      actionError instanceof Error
        ? actionError.message
        : "The requested action failed.",
    );
    setSuccess("");
  }

  function handleProductChange(event) {
    const { name, value } = event.target;

    setProductForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  }

  function handleQuantityChange(productId, event) {
    setProductQuantities((currentQuantities) => ({
      ...currentQuantities,
      [productId]: event.target.value,
    }));
  }

  async function handleCreateProduct(event) {
    event.preventDefault();
    setActionLoading("create-product");

    try {
      const createdProduct = await createAdminProduct(
        authData,
        {
          product_name: productForm.product_name.trim(),
          description: productForm.description.trim(),
          price: Number(productForm.price),
          quantity: Number(productForm.quantity),
          url: productForm.url.trim(),
          category_id: Number(productForm.category_id),
        },
      );

      setProducts((currentProducts) => [
        ...currentProducts,
        createdProduct,
      ]);

      setProductQuantities((currentQuantities) => ({
        ...currentQuantities,
        [createdProduct.id]: createdProduct.quantity,
      }));

      setProductForm(initialProductForm);
      showSuccess("Product created successfully.");
    } catch (actionError) {
      showError(actionError);
    } finally {
      setActionLoading("");
    }
  }

  async function handleUpdateQuantity(product) {
    const quantity = Number(productQuantities[product.id]);

    if (!Number.isInteger(quantity) || quantity < 0) {
      showError(
        new Error("Quantity must be a whole number of zero or more."),
      );
      return;
    }

    setActionLoading(`quantity-${product.id}`);

    try {
      const updatedProduct =
        await updateAdminProductQuantity(
          authData,
          product.id,
          quantity,
        );

      setProducts((currentProducts) =>
        currentProducts.map((currentProduct) =>
          currentProduct.id === updatedProduct.id
            ? updatedProduct
            : currentProduct,
        ),
      );

      showSuccess("Product quantity updated.");
    } catch (actionError) {
      showError(actionError);
    } finally {
      setActionLoading("");
    }
  }

  async function handleDeleteProduct(product) {
    setActionLoading(`delete-${product.id}`);

    try {
      await deleteAdminProduct(authData, product.id);

      setProducts((currentProducts) =>
        currentProducts.filter(
          (currentProduct) =>
            currentProduct.id !== product.id,
        ),
      );

      showSuccess("Product deleted successfully.");
    } catch (actionError) {
      showError(actionError);
    } finally {
      setActionLoading("");
    }
  }

  async function handleCreateCategory(event) {
    event.preventDefault();

    if (!categoryName.trim()) {
      showError(new Error("Category name is required."));
      return;
    }

    setActionLoading("create-category");

    try {
      const createdCategory = await createAdminCategory(
        authData,
        categoryName.trim(),
      );

      setCategories((currentCategories) => [
        ...currentCategories,
        createdCategory,
      ]);

      setCategoryName("");
      showSuccess("Category created successfully.");
    } catch (actionError) {
      showError(actionError);
    } finally {
      setActionLoading("");
    }
  }

  function startCategoryEdit(category) {
    setEditingCategoryId(category.category_id);
    setCategoryDraft(category.category_name);
    setError("");
    setSuccess("");
  }

  function cancelCategoryEdit() {
    setEditingCategoryId(null);
    setCategoryDraft("");
  }

  async function handleUpdateCategory(categoryId) {
    if (!categoryDraft.trim()) {
      showError(new Error("Category name is required."));
      return;
    }

    setActionLoading(`category-${categoryId}`);

    try {
      const updatedCategory =
        await updateAdminCategory(
          authData,
          categoryId,
          categoryDraft.trim(),
        );

      setCategories((currentCategories) =>
        currentCategories.map((category) =>
          category.category_id === categoryId
            ? updatedCategory
            : category,
        ),
      );

      cancelCategoryEdit();
      showSuccess("Category updated successfully.");
    } catch (actionError) {
      showError(actionError);
    } finally {
      setActionLoading("");
    }
  }

  if (isLoading) {
    return (
      <section className="admin-dashboard">
        <div className="admin-state-card">
          <p className="eyebrow">Administration</p>
          <h1>Loading dashboard...</h1>
          <p>Preparing admin data.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="admin-dashboard">
      <header className="admin-dashboard-header">
        <div>
          <p className="eyebrow">Administration</p>
          <h1>Admin Dashboard</h1>
          <p>
            Manage products, categories, and customer orders.
          </p>
        </div>

        <span className="admin-role-badge">
          Role: {authData.role}
        </span>
      </header>

      <nav className="admin-section-nav">
        <button
          className={
            activeSection === "products"
              ? "admin-nav-button active"
              : "admin-nav-button"
          }
          type="button"
          onClick={() => setActiveSection("products")}
        >
          Products
        </button>

        <button
          className={
            activeSection === "categories"
              ? "admin-nav-button active"
              : "admin-nav-button"
          }
          type="button"
          onClick={() => setActiveSection("categories")}
        >
          Categories
        </button>

        <button
          className={
            activeSection === "orders"
              ? "admin-nav-button active"
              : "admin-nav-button"
          }
          type="button"
          onClick={() => setActiveSection("orders")}
        >
          Orders
        </button>
      </nav>

      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}

      {success && (
        <p className="admin-success" role="status">
          {success}
        </p>
      )}

      {activeSection === "products" && (
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <p className="eyebrow">Catalogue</p>
              <h2>Manage Products</h2>
            </div>
            <span>{products.length} products</span>
          </div>

          <form
            className="admin-form"
            onSubmit={handleCreateProduct}
          >
            <h3>Create Product</h3>

            <div className="admin-form-grid">
              <input
                name="product_name"
                value={productForm.product_name}
                onChange={handleProductChange}
                placeholder="Product name"
                required
              />

              <input
                name="price"
                type="number"
                min="0.01"
                step="0.01"
                value={productForm.price}
                onChange={handleProductChange}
                placeholder="Price"
                required
              />

              <input
                name="quantity"
                type="number"
                min="0"
                value={productForm.quantity}
                onChange={handleProductChange}
                placeholder="Quantity"
                required
              />

              <select
                name="category_id"
                value={productForm.category_id}
                onChange={handleProductChange}
                required
              >
                <option value="">Select category</option>

                {categories.map((category) => (
                  <option
                    key={category.category_id}
                    value={category.category_id}
                  >
                    {category.category_name}
                  </option>
                ))}
              </select>

              <input
                className="admin-form-wide"
                name="url"
                value={productForm.url}
                onChange={handleProductChange}
                placeholder="Product image URL"
                required
              />

              <textarea
                className="admin-form-wide"
                name="description"
                value={productForm.description}
                onChange={handleProductChange}
                placeholder="Product description"
                rows="3"
                required
              />
            </div>

            <button
              className="primary-button"
              type="submit"
              disabled={actionLoading === "create-product"}
            >
              {actionLoading === "create-product"
                ? "Creating..."
                : "Create Product"}
            </button>
          </form>

          <div className="admin-list">
            {products.map((product) => (
              <article className="admin-list-row" key={product.id}>
                <div>
                  <strong>{product.name}</strong>
                  <span>{product.category}</span>
                  <small>${product.price.toFixed(2)}</small>
                </div>

                <div className="admin-row-actions">
                  <input
                    type="number"
                    min="0"
                    value={
                      productQuantities[product.id] ??
                      product.quantity
                    }
                    onChange={(event) =>
                      handleQuantityChange(
                        product.id,
                        event,
                      )
                    }
                    aria-label={`Quantity for ${product.name}`}
                  />

                  <button
                    className="secondary-button"
                    type="button"
                    disabled={
                      actionLoading ===
                      `quantity-${product.id}`
                    }
                    onClick={() =>
                      handleUpdateQuantity(product)
                    }
                  >
                    {actionLoading ===
                    `quantity-${product.id}`
                      ? "Saving..."
                      : "Update"}
                  </button>

                  <button
                    className="danger-button"
                    type="button"
                    disabled={
                      actionLoading ===
                      `delete-${product.id}`
                    }
                    onClick={() =>
                      handleDeleteProduct(product)
                    }
                  >
                    {actionLoading ===
                    `delete-${product.id}`
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {activeSection === "categories" && (
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <p className="eyebrow">Catalogue structure</p>
              <h2>Manage Categories</h2>
            </div>
            <span>{categories.length} categories</span>
          </div>

          <form
            className="admin-inline-form"
            onSubmit={handleCreateCategory}
          >
            <input
              value={categoryName}
              onChange={(event) =>
                setCategoryName(event.target.value)
              }
              placeholder="New category name"
              required
            />

            <button
              className="primary-button"
              type="submit"
              disabled={actionLoading === "create-category"}
            >
              {actionLoading === "create-category"
                ? "Creating..."
                : "Create Category"}
            </button>
          </form>

          <div className="admin-list">
            {categories.map((category) => (
              <article
                className="admin-list-row"
                key={category.category_id}
              >
                {editingCategoryId === category.category_id ? (
                  <input
                    value={categoryDraft}
                    onChange={(event) =>
                      setCategoryDraft(event.target.value)
                    }
                    aria-label="Category name"
                  />
                ) : (
                  <strong>{category.category_name}</strong>
                )}

                <div className="admin-row-actions">
                  {editingCategoryId === category.category_id ? (
                    <>
                      <button
                        className="secondary-button"
                        type="button"
                        disabled={
                          actionLoading ===
                          `category-${category.category_id}`
                        }
                        onClick={() =>
                          handleUpdateCategory(
                            category.category_id,
                          )
                        }
                      >
                        {actionLoading ===
                        `category-${category.category_id}`
                          ? "Saving..."
                          : "Save"}
                      </button>

                      <button
                        className="secondary-button"
                        type="button"
                        onClick={cancelCategoryEdit}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() =>
                        startCategoryEdit(category)
                      }
                    >
                      Edit
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {activeSection === "orders" && (
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <p className="eyebrow">Operations</p>
              <h2>All Orders</h2>
            </div>
            <span>{orders.length} orders</span>
          </div>

          <div className="admin-orders">
            {orders.length === 0 ? (
              <div className="admin-state-card">
                <h3>No orders found</h3>
                <p>There are no customer orders yet.</p>
              </div>
            ) : (
              orders.map((order) => (
                <article
                  className="admin-order-row"
                  key={order.order_id}
                >
                  <strong>#{order.order_id}</strong>
                  <span>
                    User: {order.user_id}
                  </span>
                  <span>
                    {formatDate(order.order_date)}
                  </span>
                  <span>
                    {order.payment_method}
                  </span>
                  <strong>
                    ${order.total_amount.toFixed(2)}
                  </strong>
                </article>
              ))
            )}
          </div>
        </section>
      )}
    </section>
  );
}

export default AdminDashboard;