import axios from 'axios';

export const AUTH_TOKEN_KEY = 'tripforge_token';
export const ACTIVE_USER_KEY = 'tripforge_user';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function clearAuthStorage() {
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(ACTIVE_USER_KEY);
  } catch {
    // Ignore storage access errors
  }
}

apiClient.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Ignore storage access errors
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthAttempt = url.includes('/auth/login') || url.includes('/auth/register');

    if (status === 401 && !isAuthAttempt) {
      clearAuthStorage();
      if (
        typeof window !== 'undefined' &&
        !window.location.pathname.startsWith('/login') &&
        !window.location.pathname.startsWith('/register') &&
        !window.location.pathname.startsWith('/shared/') &&
        window.location.pathname !== '/'
      ) {
        window.location.assign('/login');
      }
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      'Unable to complete request. Please try again.';
    const wrapped = new Error(message);
    wrapped.status = status;
    wrapped.code = error.response?.data?.code;
    return Promise.reject(wrapped);
  }
);

export function unwrap(response) {
  const body = response?.data;
  if (body && typeof body === 'object' && 'data' in body) {
    return body.data;
  }
  return body;
}

export function simulateNetworkDelay(ms = 120) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

export default apiClient;
