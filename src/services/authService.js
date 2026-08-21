import { jwtDecode } from "jwt-decode";

import {
  apiClient,
  getApiErrorMessage,
} from "./apiClient";

const AUTH_STORAGE_KEY = "shopping_auth";

export async function registerUser(userData) {
  try {
    const response = await apiClient.post(
      "/api/users/register",
      userData,
    );

    return response.data;
  } catch (error) {
    throw new Error(
      getApiErrorMessage(error, "Registration failed."),
    );
  }
}

export async function loginUser(email, password) {
  const formData = new URLSearchParams();

  formData.append("username", email);
  formData.append("password", password);

  try {
    const response = await apiClient.post(
      "/api/users/login",
      formData,
      {
        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded",
        },
      },
    );

    return response.data;
  } catch (error) {
    throw new Error(
      getApiErrorMessage(error, "Login failed."),
    );
  }
}

export function decodeAccessToken(accessToken) {
  if (!accessToken) {
    throw new Error("Access token is missing.");
  }

  try {
    const decodedToken = jwtDecode(accessToken);

    if (
      decodedToken.user_id === undefined ||
      typeof decodedToken.role !== "string" ||
      typeof decodedToken.exp !== "number"
    ) {
      throw new Error("Required token information is missing.");
    }

    if (decodedToken.exp <= Math.floor(Date.now() / 1000)) {
      throw new Error("The access token has expired.");
    }

    return {
      userId: decodedToken.user_id,
      role: decodedToken.role,
      expiresAt: decodedToken.exp,
    };
  } catch {
    throw new Error(
      "The access token is invalid or expired.",
    );
  }
}

export function saveAuthData(authData) {
  const storedAuthData = {
    access_token: authData.access_token,
    token_type: authData.token_type,
    userId: authData.userId,
    role: authData.role,
    expiresAt: authData.expiresAt,
  };

  localStorage.setItem(
    AUTH_STORAGE_KEY,
    JSON.stringify(storedAuthData),
  );
}

export function getStoredAuthData() {
  const storedAuthData = localStorage.getItem(
    AUTH_STORAGE_KEY,
  );

  if (!storedAuthData) {
    return null;
  }

  try {
    const parsedAuthData = JSON.parse(storedAuthData);
    const tokenData = decodeAccessToken(
      parsedAuthData.access_token,
    );

    return {
      ...parsedAuthData,
      ...tokenData,
    };
  } catch {
    clearStoredAuthData();
    return null;
  }
}

export function clearStoredAuthData() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}