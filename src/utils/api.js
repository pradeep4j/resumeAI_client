import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5500';

const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Open the global UpgradeModal whenever the server says a paid plan / quota is required (HTTP 402).
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const code = error?.response?.data?.code;
    if (error?.response?.status === 402 && (code === 'QUOTA_EXCEEDED' || code === 'PLAN_UPGRADE_REQUIRED')) {
      window.dispatchEvent(new CustomEvent('plan:upgrade', { detail: error.response.data }));
    }
    return Promise.reject(error);
  }
);

export default api;
export { API_URL };
