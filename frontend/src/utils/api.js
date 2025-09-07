import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:5000/api" });

export const loginUser = (data) => API.post("/auth/login", data);
export const signupUser = (data) => API.post("/auth/signup", data);
export const getProducts = (token) =>
  API.get("/products", { headers: { Authorization: `Bearer ${token}` } });
export const createInvestment = (payload) => API.post("/investments", payload);
export const getMe = () => API.get("/auth/me");
export const getRecommendations = () => API.get("/products/recommendations");
export const getPortfolio = (userId) =>
  API.get(`/investments/portfolio/${userId}`);
export const passwordStrength = (password) =>
  API.post("/auth/password/strength", { password });

// Password reset (OTP/email-based)
export const requestPasswordOtp = (email) =>
  API.post("/auth/password/request-otp", { email });
export const resetPasswordWithOtp = (payload) =>
  API.post("/auth/password/reset", payload);

// Admin functions
export const createProduct = (data) => API.post("/products", data);
export const updateProduct = (id, data) => API.put(`/products/${id}`, data);
export const deleteProduct = (id) => API.delete(`/products/${id}`);
export const getAllInvestments = () => API.get("/logs/admin/investments");
// Monetary transaction logs for current user
export const getLogs = (userId) => API.get(`/logs/user/${userId}`);

// New Admin APIs
export const getPlatformStats = () => API.get("/admin/stats");
export const getAllUsers = () => API.get("/admin/users");
export const getUserDetails = (userId) => API.get(`/admin/users/${userId}`);
export const updateUserStatus = (userId, status) =>
  API.put(`/admin/users/${userId}/status`, { status });
export const getPlatformAnalytics = () => API.get("/admin/analytics");
export const getAllLogs = () => API.get("/admin/logs");

// Profile functions
export const updateProfile = (data) => API.put("/auth/profile", data);

// Attach token automatically if present
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
