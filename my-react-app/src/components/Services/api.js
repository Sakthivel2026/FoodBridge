import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function getStoredToken() {
  return (
    localStorage.getItem('fwm_token') || sessionStorage.getItem('fwm_token')
  );
}

export function setStoredToken(token, remember = true) {
  localStorage.removeItem('fwm_token');
  sessionStorage.removeItem('fwm_token');
  if (!token) return;
  if (remember) {
    localStorage.setItem('fwm_token', token);
  } else {
    sessionStorage.setItem('fwm_token', token);
  }
}

export function clearStoredAuth() {
  localStorage.removeItem('fwm_token');
  sessionStorage.removeItem('fwm_token');
  localStorage.removeItem('fwm_user');
  sessionStorage.removeItem('fwm_user');
}

api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && getStoredToken()) {
      clearStoredAuth();
    }
    const message = !error.response
      ? `Cannot connect to the backend server (${API_BASE_URL}). Please make sure "npm run dev" is running inside the backend folder.`
      : error.response?.data?.message ||
        error.message ||
        'Request failed. Please try again.';
    return Promise.reject(new Error(message));
  }
);

export default api;
