
import axios from 'axios';

// Android emulator: use 10.0.2.2
// Physical phone: replace with your computer's IPv4 address.
const api = axios.create({
  baseURL: 'http://192.168.1.4:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getProducts = () => api.get('/products');
export const getProduct = (id) => api.get(`/products/${id}`);
export const createProduct = (data) => api.post('/products', data);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data);
export const deleteProduct = (id) => api.delete(`/products/${id}`);

export const getCategories = () => api.get('/categories');
export const createCategory = (data) => api.post('/categories', data);
export const updateCategory = (id, data) => api.put(`/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/categories/${id}`);

export const getInventory = () => api.get('/inventory');
export const adjustInventory = (data) => api.post('/inventory/adjust', data);

export default api;
