import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error("VITE_API_BASE_URL is not configured.");
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

export function getApiErrorMessage(error, defaultMessage) {
  const errorDetails = error?.response?.data?.detail;

  if (Array.isArray(errorDetails)) {
    return errorDetails
      .map((detail) => detail.msg)
      .join(", ");
  }

  return errorDetails || defaultMessage;
}

export function getAuthHeaders(authData) {
  if (!authData?.access_token) {
    throw new Error("Please log in before continuing.");
  }

  return {
    Authorization: `Bearer ${authData.access_token}`,
  };
}