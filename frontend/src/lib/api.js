import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

const api = axios.create({ baseURL: API_URL });

// Attach token on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("admin_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const login = (password) =>
  api.post("/api/auth/login", { password });

export const getStats = () =>
  api.get("/api/bookings/stats");

export const getBookings = () =>
  api.get("/api/bookings/");

export const updateBookingStatus = (id, status) =>
  api.patch(`/api/bookings/${id}/status`, { status });

export const getOrders = () =>
  api.get("/api/bookings/orders/all");

export const updateOrderStatus = (id, status) =>
  api.patch(`/api/bookings/orders/${id}/status`, { status });

export const getCustomers = () =>
  api.get("/api/customers/");

export const getCustomer = (telegramId) =>
  api.get(`/api/customers/${telegramId}`);

export default api;
