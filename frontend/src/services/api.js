import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

/* Attach the bearer token to every outgoing request. */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/*
 * A 401 means the token is missing, invalid or expired: clear the session and
 * bounce to login. A 403 is a *valid* session hitting a forbidden resource, so
 * it must not log the user out — the caller decides what to show.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      const { pathname } = window.location;
      if (!['/login', '/register', '/'].includes(pathname)) {
        window.location.replace('/login?expired=1');
      }
    }
    return Promise.reject(error);
  }
);

/** Pulls the human-readable message out of an axios error. */
export const errorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const data = error?.response?.data;
  if (data?.errors?.length) return data.errors[0].message;
  if (data?.message) return data.message;
  if (error?.code === 'ERR_NETWORK') {
    return 'Cannot reach the server. Please check your connection.';
  }
  return fallback;
};

/** Drops empty filter values so they are not sent as `?status=`. */
const clean = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));

/* --------------------------------- API --------------------------------- */

export const authApi = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  profile: () => api.get('/auth/profile'),
  logout: () => api.post('/auth/logout'),
};

export const ticketApi = {
  create: (payload) => api.post('/tickets', payload),
  myTickets: (params) => api.get('/tickets/my-tickets', { params: clean(params) }),
  getOne: (id) => api.get(`/tickets/${id}`),
  update: (id, payload) => api.patch(`/tickets/${id}`, payload),
  remove: (id) => api.delete(`/tickets/${id}`),
};

export const adminApi = {
  dashboard: () => api.get('/admin/dashboard'),
  tickets: (params) => api.get('/admin/tickets', { params: clean(params) }),
  users: (params) => api.get('/admin/users', { params: clean(params) }),
  setStatus: (id, status) => api.patch(`/admin/tickets/${id}/status`, { status }),
  setPriority: (id, priority) => api.patch(`/admin/tickets/${id}/priority`, { priority }),
  assign: (id, assignedTo) => api.patch(`/admin/tickets/${id}/assign`, { assignedTo }),
  remove: (id) => api.delete(`/admin/tickets/${id}`),
};

export const chatApi = {
  send: (message) => api.post('/chat', { message }),
  history: () => api.get('/chat/history'),
  clear: () => api.delete('/chat/history'),
};

export default api;
