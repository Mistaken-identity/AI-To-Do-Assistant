import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const registerTenant = (data) => api.post('/auth/register', data);
export const registerLandlord = (data) => api.post('/auth/register-landlord', data);
export const login = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');

// Properties
export const getProperties = (params) => api.get('/properties', { params });
export const searchProperties = (params) => api.get('/properties/search', { params });
export const getProperty = (id) => api.get(`/properties/${id}`);
export const getAreas = () => api.get('/properties/areas');
export const getMyListings = () => api.get('/properties/landlord/my-listings');
export const createProperty = (formData) =>
  api.post('/properties', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const updateProperty = (id, formData) =>
  api.put(`/properties/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const deleteProperty = (id) => api.delete(`/properties/${id}`);

// Payment
export const initiateSTKPush = (data) => api.post('/payment/stkpush', data);
export const checkPaymentStatus = (checkoutRequestId) =>
  api.get(`/payment/status/${checkoutRequestId}`);

// Admin
export const getAdminStats = () => api.get('/admin/stats');
export const getAdminLandlords = (params) => api.get('/admin/landlords', { params });
export const approveLandlord = (id, data) => api.put(`/admin/approve/${id}`, data);
export const getAdminPayments = (params) => api.get('/admin/payments', { params });
export const getAdminProperties = (params) => api.get('/admin/properties', { params });
export const approveProperty = (id, data) => api.put(`/admin/properties/${id}/approve`, data);

export default api;
