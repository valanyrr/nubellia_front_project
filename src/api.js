import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api' });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('salon_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function getError(error, fallback = 'Ocurrió un error. Intenta nuevamente.') {
  return error?.response?.data?.message || fallback;
}
export default api;
