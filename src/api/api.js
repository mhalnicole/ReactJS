import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach Authorization: Bearer <token> from sessionStorage
API.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Authentication Endpoints
export const registerUser = (userData) => API.post('/register', userData);
export const loginUser = (userData) => API.post('/login', userData);
export const getUserById = (id) => API.get(`/user/${id}`);

// Service Request CRUD Endpoints
export const getMyRequests = () => API.get('/requests');
export const getRequestById = (id) => API.get(`/requests/${id}`);
export const createServiceRequest = (requestData) => API.post('/requests', requestData);
export const updateServiceRequest = (id, requestData) => API.put(`/requests/${id}`, requestData);
export const deleteServiceRequest = (id) => API.delete(`/requests/${id}`);

export default API;
