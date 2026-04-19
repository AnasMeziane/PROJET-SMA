import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  getMe: () => api.get("/auth/me"),
  updateMe: (data) => api.put("/auth/me", data),
};

// Predictions
export const predictionAPI = {
  create: (data) => api.post("/predictions/", data),
  getAll: () => api.get("/predictions/"),
  getOne: (id) => api.get(`/predictions/${id}`),
  delete: (id) => api.delete(`/predictions/${id}`),
};

// Disease Detection
export const diseaseAPI = {
  detect: (formData) =>
    api.post("/diseases/detect", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getAll: () => api.get("/diseases/"),
  getOne: (id) => api.get(`/diseases/${id}`),
  delete: (id) => api.delete(`/diseases/${id}`),
};

// Products
export const productAPI = {
  create: (data) => api.post("/products/", data),
  getAll: (params) => api.get("/products/", { params }),
  getMy: () => api.get("/products/my"),
  getOne: (id) => api.get(`/products/${id}`),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
  uploadImage: (id, formData) =>
    api.post(`/products/${id}/image`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

// Messages
export const messageAPI = {
  send: (data) => api.post("/messages/", data),
  getConversations: () => api.get("/messages/conversations"),
  getMessages: (userId) => api.get(`/messages/${userId}`),
  getUnreadCount: () => api.get("/messages/unread-count"),
};

// News
export const newsAPI = {
  create: (data) => api.post("/news/", data),
  getAll: (params) => api.get("/news/", { params }),
  getOne: (id) => api.get(`/news/${id}`),
  update: (id, data) => api.put(`/news/${id}`, data),
  delete: (id) => api.delete(`/news/${id}`),
  uploadImage: (id, formData) =>
    api.post(`/news/${id}/image`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  fetchExternal: (params) => api.get("/news/external/fetch", { params }),
  importExternal: (data) => api.post("/news/external/import", data),
};

// Admin
export const adminAPI = {
  getDashboard: () => api.get("/admin/dashboard"),
  getUsers: (params) => api.get("/admin/users", { params }),
  getUser: (id) => api.get(`/admin/users/${id}`),
  updateUserRole: (id, role) => api.put(`/admin/users/${id}/role?role=${role}`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`),
};

export const getImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  return `${API_BASE_URL}/${path}`;
};

export default api;
