import axios from 'axios';

// Base API instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ua_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 unauthorized globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('ua_token');
      localStorage.removeItem('ua_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth API ─────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  getMe:    ()     => api.get('/auth/me'),
};

// ─── User API ─────────────────────────────────────────────────────────────────
export const userAPI = {
  getProfile:    ()       => api.get('/users/profile'),
  updateProfile: (data)   => api.put('/users/profile', data),
  getAll:        ()       => api.get('/users'),
  updateRole:    (id, role) => api.put(`/users/${id}/role`, { role }),
  getAnalytics:  ()       => api.get('/users/analytics'),
};

// ─── Provider API (public) ────────────────────────────────────────────────────
export const providerAPI = {
  getAll:   (params) => api.get('/users/providers', { params }),
  getOne:   (id)     => api.get(`/users/providers/${id}`),
};

// ─── Service API ──────────────────────────────────────────────────────────────
export const serviceAPI = {
  getAll:    (params) => api.get('/services', { params }),
  getOne:    (id)     => api.get(`/services/${id}`),
  getMy:     ()       => api.get('/services/my'),
  create:    (data)   => api.post('/services', data),
  update:    (id, data) => api.put(`/services/${id}`, data),
  delete:    (id)     => api.delete(`/services/${id}`),
};

// ─── Booking API ──────────────────────────────────────────────────────────────
export const bookingAPI = {
  create:       (data) => api.post('/bookings', data),
  getAll:       ()     => api.get('/bookings'),
  getOne:       (id)   => api.get(`/bookings/${id}`),
  updateStatus: (id, status) => api.put(`/bookings/${id}`, { status }),
};

// ─── Review API ───────────────────────────────────────────────────────────────
export const reviewAPI = {
  add:      (data)      => api.post('/reviews', data),
  getByService: (serviceId) => api.get(`/reviews/${serviceId}`),
  delete:   (id)        => api.delete(`/reviews/${id}`),
};

// ─── Notification API ─────────────────────────────────────────────────────────
export const notificationAPI = {
  getAll:   () => api.get('/notifications'),
  markRead: () => api.put('/notifications/read'),
};

export default api;
