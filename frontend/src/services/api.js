import axios from 'axios';
import useAuthStore from '../store/authStore.js';

/**
 * Axios instance pre-configured with:
 * - Base URL (via Vite proxy or VITE_API_URL)
 * - JWT Authorization header injection
 * - 401 auto-logout
 */
/**
 * Gets the actual API base URL, resolving 'localhost' to the current hostname
 * if accessed via a network IP.
 */
const getBaseURL = () => {
  const envUrl = import.meta.env.VITE_API_URL || '/api';
  if (envUrl.includes('localhost') && window.location.hostname !== 'localhost') {
    return envUrl.replace('localhost', window.location.hostname);
  }
  return envUrl;
};

const api = axios.create({
  baseURL: getBaseURL(),
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
