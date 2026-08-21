import {
  apiClient,
  getApiErrorMessage,
  getAuthHeaders,
} from "./apiClient";

function mapProduct(product) {
  return {
    id: product.product_id,
    name: product.product_name,
    category: product.category_name,
    categoryId: product.category_id,
    description: product.description,
    price: product.price,
    quantity: product.quantity,
    url: product.url,
  };
}

function getError(error, defaultMessage) {
  return new Error(
    getApiErrorMessage(error, defaultMessage),
  );
}

export async function getAdminProducts(authData) {
  try {
    const response = await apiClient.get(
      "/api/products/",
      {
        headers: getAuthHeaders(authData),
      },
    );

    return response.data.map(mapProduct);
  } catch (error) {
    throw getError(error, "Unable to load products.");
  }
}

export async function getAdminCategories() {
  try {
    const response = await apiClient.get(
      "/api/categories/list",
    );

    return response.data;
  } catch (error) {
    throw getError(error, "Unable to load categories.");
  }
}

export async function getAdminOrders(authData) {
  try {
    const response = await apiClient.get(
      "/api/admin/orders",
      {
        headers: getAuthHeaders(authData),
      },
    );

    return response.data;
  } catch (error) {
    throw getError(error, "Unable to load orders.");
  }
}

export async function createAdminProduct(
  authData,
  productData,
) {
  try {
    const response = await apiClient.post(
      "/api/admin/products/",
      productData,
      {
        headers: getAuthHeaders(authData),
      },
    );

    return mapProduct(response.data);
  } catch (error) {
    throw getError(error, "Unable to create product.");
  }
}

export async function updateAdminProductQuantity(
  authData,
  productId,
  quantity,
) {
  try {
    const response = await apiClient.patch(
      `/api/admin/products/${productId}/quantity`,
      { quantity },
      {
        headers: getAuthHeaders(authData),
      },
    );

    return mapProduct(response.data);
  } catch (error) {
    throw getError(
      error,
      "Unable to update product quantity.",
    );
  }
}

export async function deleteAdminProduct(
  authData,
  productId,
) {
  try {
    await apiClient.delete(
      `/api/admin/products/${productId}`,
      {
        headers: getAuthHeaders(authData),
      },
    );
  } catch (error) {
    throw getError(error, "Unable to delete product.");
  }
}

export async function createAdminCategory(
  authData,
  categoryName,
) {
  try {
    const response = await apiClient.post(
      "/api/admin/categories/",
      { category_name: categoryName },
      {
        headers: getAuthHeaders(authData),
      },
    );

    return response.data;
  } catch (error) {
    throw getError(error, "Unable to create category.");
  }
}

export async function updateAdminCategory(
  authData,
  categoryId,
  categoryName,
) {
  try {
    const response = await apiClient.patch(
      `/api/admin/categories/${categoryId}`,
      { category_name: categoryName },
      {
        headers: getAuthHeaders(authData),
      },
    );

    return response.data;
  } catch (error) {
    throw getError(error, "Unable to update category.");
  }
}