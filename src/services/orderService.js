import {
  apiClient,
  getApiErrorMessage,
  getAuthHeaders,
} from "./apiClient";

export async function checkoutOrder(
  authData,
  paymentMethod,
) {
  if (!authData?.userId) {
    throw new Error(
      "Logged-in user information is missing.",
    );
  }

  try {
    const response = await apiClient.post(
      "/api/orders/",
      {
        user_id: authData.userId,
        payment_method: paymentMethod,
      },
      {
        headers: getAuthHeaders(authData),
      },
    );

    return response.data;
  } catch (error) {
    throw new Error(
      getApiErrorMessage(
        error,
        "Unable to place the order.",
      ),
    );
  }
}

export async function getOrderHistory(authData) {
  if (!authData?.userId) {
    throw new Error(
      "Logged-in user information is missing.",
    );
  }

  try {
    const response = await apiClient.get(
      `/api/orders/history/${authData.userId}`,
      {
        headers: getAuthHeaders(authData),
      },
    );

    return response.data;
  } catch (error) {
    throw new Error(
      getApiErrorMessage(
        error,
        "Unable to load your order history.",
      ),
    );
  }
}

export async function getOrderDetails(
  authData,
  orderId,
) {
  try {
    const response = await apiClient.get(
      `/api/orders/${orderId}/details`,
      {
        headers: getAuthHeaders(authData),
      },
    );

    return response.data;
  } catch (error) {
    throw new Error(
      getApiErrorMessage(
        error,
        "Unable to load the order details.",
      ),
    );
  }
}