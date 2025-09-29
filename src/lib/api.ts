// lib/api.ts
import axios, { AxiosInstance, AxiosError } from "axios";
import { AppDispatch } from "@/store/store"; // import your store type
import { logoutUser } from "@/store/authSlice";

const API_URL = "http://192.168.254.44:8080";

const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// --- inject store after creation to avoid circular imports ---
let injectedStore: AppDispatch | null = null;

export const injectStore = (store: AppDispatch) => {
  injectedStore = store;
};

// ---------------- In-memory access token (short-lived) ----------------
let accessToken: string | null = null;
export function setAuthToken(token: string | null) {
  accessToken = token;
}
export function getAuthToken() {
  return accessToken;
}

// Attach Authorization header if we have a current access token.
api.interceptors.request.use(
  (config: import("axios").InternalAxiosRequestConfig) => {
    if (accessToken) {
      config.headers = config.headers || {};
      if (!config.headers["Authorization"]) {
        config.headers["Authorization"] = `Bearer ${accessToken}`;
      }
    }
    return config;
  }
);

// --- response interceptor for 401 handling ---
api.interceptors.response.use(
  (response) => response,
  async (
    error: AxiosError & { config: import("axios").InternalAxiosRequestConfig }
  ) => {
    const originalRequest =
      error.config as import("axios").InternalAxiosRequestConfig & {
        _retry?: boolean;
      };

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (!originalRequest.url?.includes("/login")) {
        if (injectedStore) await injectedStore(logoutUser());
        if (typeof window !== "undefined") window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
