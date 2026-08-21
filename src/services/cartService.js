import {
  apiClient,
  getApiErrorMessage,
  getAuthHeaders,
} from "./apiClient";

function mapCartItem(cartItem) {
  return {
    id: cartItem.product_id,
    cartItemId: cartItem.cart_id,
    userId: cartItem.user_id,
    cartQuantity: cartItem.quantity,
  };
}

function mapCartSummary(summaryData) {
  return {
    userId: summaryData.user_id,
    totalAmount: summaryData.total_price,
    items: summaryData.items.map((item) => ({
      id: item.product_id,
      cartItemId: item.cart_id,
      name: item.product_name,
      price: item.unit_price,
      cartQuantity: item.quantity,
      subtotal: item.subtotal,
    })),
  };
}

export async function addCartItem(
  authData,
  productId,
  quantity,
) {
  try {
    const response = await apiClient.post(
      "/api/cart/",
      {
        product_id: productId,
        quantity,
      },
      {
        headers: getAuthHeaders(authData),
      },
    );

    return mapCartItem(response.data);
  } catch (error) {
    throw new Error(
      getApiErrorMessage(
        error,
        "Unable to add the product to your cart.",
      ),
    );
  }
}

export async function getCartSummary(authData) {
  if (!authData?.userId) {
    throw new Error(
      "Logged-in user information is missing.",
    );
  }

  try {
    const response = await apiClient.get(
      "/api/cart/summary",
      {
        params: {
          user_id: authData.userId,
        },
        headers: getAuthHeaders(authData),
      },
    );

    return mapCartSummary(response.data);
  } catch (error) {
    throw new Error(
      getApiErrorMessage(
        error,
        "Unable to load your cart.",
      ),
    );
  }
}

export async function updateCartItem(
  authData,
  cartItemId,
  quantity,
) {
  try {
    const response = await apiClient.patch(
      `/api/cart/${cartItemId}`,
      { quantity },
      {
        headers: getAuthHeaders(authData),
      },
    );

    return mapCartItem(response.data);
  } catch (error) {
    throw new Error(
      getApiErrorMessage(
        error,
        "Unable to update the cart item.",
      ),
    );
  }
}

export async function removeCartItem(
  authData,
  cartItemId,
) {
  try {
    await apiClient.delete(
      `/api/cart/${cartItemId}`,
      {
        headers: getAuthHeaders(authData),
      },
    );
  } catch (error) {
    throw new Error(
      getApiErrorMessage(
        error,
        "Unable to remove the cart item.",
      ),
    );
  }
}