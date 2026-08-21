import {
  apiClient,
  getApiErrorMessage,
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

export async function getProducts() {
  try {
    const response = await apiClient.get(
      "/api/products/",
    );

    return response.data.map(mapProduct);
  } catch (error) {
    throw new Error(
      getApiErrorMessage(
        error,
        "Unable to load products.",
      ),
    );
  }
}

export async function searchProducts(
  name = "",
  categoryId = "",
) {
  const params = {};

  if (name.trim()) {
    params.name = name.trim();
  }

  if (categoryId !== "") {
    params.category_id = categoryId;
  }

  try {
    const response = await apiClient.get(
      "/api/products/search",
      { params },
    );

    return response.data.map(mapProduct);
  } catch (error) {
    throw new Error(
      getApiErrorMessage(
        error,
        "Unable to search products.",
      ),
    );
  }
}

export async function getProductById(productId) {
  try {
    const response = await apiClient.get(
      `/api/products/${productId}`,
    );

    return mapProduct(response.data);
  } catch (error) {
    throw new Error(
      getApiErrorMessage(
        error,
        "Unable to load product.",
      ),
    );
  }
}