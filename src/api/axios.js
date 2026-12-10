import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

// Request interceptor: add the token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor: clear the token on 401 (expired / invalid)
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const url = error.config?.url || "";
    const isAuthCall =
      url.includes("/auth/login") || url.includes("/auth/verify-otp");
    if (
      error.response?.status === 401 &&
      !isAuthCall &&
      localStorage.getItem("token")
    ) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

// Bulletproof error extractor
export const getErrorMessage = (err) => {
  if (!err) return "Something went wrong.";
  if (!err.response)
    return "Network error. Please check your internet connection.";

  const data = err.response.data;

  // 1. Direct message
  if (data?.message) return data.message;

  // 2. Validation errors array
  if (data?.errors && Array.isArray(data.errors)) {
    return (
      data.errors[0]?.msg ||
      data.errors[0]?.message ||
      "Validation error occurred."
    );
  }

  // 3. Error string
  if (data?.error) return data.error;

  // 4. Status code fallbacks
  if (err.response.status === 401) return "Unauthorized. Please log in again.";
  if (err.response.status === 403)
    return "You do not have permission to do this.";
  if (err.response.status === 404) return "Resource not found.";
  if (err.response.status === 500)
    return "Server error. Please try again later.";

  return "Something went wrong. Please try again.";
};

export default api;
