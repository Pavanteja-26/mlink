import axios from "axios";
import { supabase } from "../lib/supabase";

/**
 * Pre-configured Axios instance.
 * In development Vite proxies /api to localhost:3001.
 * In production set VITE_API_BASE_URL env var.
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "",
  timeout: 10_000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor — attach Supabase session access token
apiClient.interceptors.request.use(async (config) => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      config.headers.Authorization = `Bearer ${session.access_token}`;
    }
  } catch (err) {
    console.error("Error setting auth token:", err);
  }
  return config;
});

// Response interceptor — unwrap Axios errors into a plain Error
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = "An unexpected error occurred.";
    if (error.response?.data) {
      const data = error.response.data;
      if (typeof data.error === "string") {
        message = data.error;
      } else if (data.error?.message) {
        message = String(data.error.message);
      } else if (typeof data.message === "string") {
        message = data.message;
      }
    }
    if (message === "An unexpected error occurred." && error.message) {
      message = error.message;
    }

    const enhanced = new Error(message) as Error & {
      status: number;
      details?: unknown[];
    };
    enhanced.status = error.response?.status ?? 0;
    enhanced.details = error.response?.data?.details;
    return Promise.reject(enhanced);
  }
);

export default apiClient;
