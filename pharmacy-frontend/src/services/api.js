import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8081/api',
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Redirect to login on 401
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ====== AUTH ======
export const login = (data) => API.post('/auth/login', data);
export const register = (data) => API.post('/auth/register', data);

// ====== MEDICINES ======
export const getMedicines = () => API.get('/medicines');
export const getActiveMedicines = () => API.get('/medicines/active');
export const getMedicinesWithStock = () => API.get('/medicines/with-stock');
export const getMedicineById = (id) => API.get(`/medicines/${id}`);
export const searchMedicines = (query) => API.get(`/medicines/search?query=${query}`);
export const getMedicinesByCategory = (catId) => API.get(`/medicines/category/${catId}`);
export const createMedicine = (data) => API.post('/medicines', data);
export const updateMedicine = (id, data) => API.put(`/medicines/${id}`, data);
export const deleteMedicine = (id) => API.delete(`/medicines/${id}`);

// ====== CATEGORIES ======
export const getCategories = () => API.get('/categories');
export const createCategory = (data) => API.post('/categories', data);
export const updateCategory = (id, data) => API.put(`/categories/${id}`, data);
export const deleteCategory = (id) => API.delete(`/categories/${id}`);

// ====== SUPPLIERS ======
export const getSuppliers = () => API.get('/suppliers');
export const getActiveSuppliers = () => API.get('/suppliers/active');
export const createSupplier = (data) => API.post('/suppliers', data);
export const updateSupplier = (id, data) => API.put(`/suppliers/${id}`, data);
export const deleteSupplier = (id) => API.delete(`/suppliers/${id}`);

// ====== BATCHES ======
export const getBatchesByMedicine = (medId) => API.get(`/batches/medicine/${medId}`);
export const getFefoBatch = (medId) => API.get(`/batches/fefo/${medId}`);
export const getExpiredBatches = () => API.get('/batches/expired');
export const getExpiringSoonBatches = (days = 90) => API.get(`/batches/expiring?days=${days}`);
export const getInventoryBatches = () => API.get('/batches/inventory');

// ====== PURCHASES ======
export const getPurchases = () => API.get('/purchases');
export const getPurchaseById = (id) => API.get(`/purchases/${id}`);
export const createPurchase = (data) => API.post('/purchases', data);

// ====== SALES ======
export const getSales = () => API.get('/sales');
export const getSaleById = (id) => API.get(`/sales/${id}`);
export const createSale = (data) => API.post('/sales', data);
export const searchSalesByInvoice = (inv) => API.get(`/sales/search?invoiceNumber=${inv}`);

// ====== DASHBOARD ======
export const getDashboardStats = () => API.get('/dashboard/stats');

export default API;
