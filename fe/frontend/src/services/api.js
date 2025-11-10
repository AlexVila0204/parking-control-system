import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthError = error.response?.status === 401;
    
    const isLoginAttempt = error.config.url.endsWith('/auth/login');

    if (isAuthError && !isLoginAttempt) {
      console.log("Interceptor: Token inválido o expirado. Redirigiendo a /login.");
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export const authService = {
  login: async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    return response.data;
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },
};

export const vehicleService = {
  getAll: async () => {
    const response = await api.get('/vehicles');
    return response.data;
  },
  
  getTypes: async () => {
    const response = await api.get('/vehicles/types');
    return response.data;
  },
  
  getByPlate: async (plate) => {
    const response = await api.get(`/vehicles/plate/${plate}`);
    return response.data;
  },
  
  create: async (vehicleData) => {
    const response = await api.post('/vehicles', vehicleData);
    return response.data;
  },
};

export const parkingService = {
  getActive: async () => {
    const response = await api.get('/parking/active');
    return response.data;
  },
  
  getHistory: async (limit = 50) => {
    const response = await api.get(`/parking/history?limit=${limit}`);
    return response.data;
  },
  
  registerEntry: async (vehicleId, notes = '') => {
    const response = await api.post('/parking/entry', { vehicleId, notes });
    return response.data;
  },
  
  registerExit: async (recordId) => {
    const response = await api.post(`/parking/exit/${recordId}`);
    return response.data;
  },
  
  checkByPlate: async (plate) => {
    const response = await api.get(`/parking/check/${plate}`);
    return response.data;
  },
  
  getStats: async () => {
    const response = await api.get('/parking/stats/daily');
    return response.data;
  },
};

export const userService = {
  getAll: async () => {
    const response = await api.get('/users');
    return response.data;
  },
  
  getById: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },
  
  create: async (userData) => {
    const response = await api.post('/users', userData);
    return response.data;
  },
  
  update: async (id, userData) => {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },
  
  delete: async (id) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },
  
  toggleStatus: async (id, isActive) => {
    const response = await api.put(`/users/${id}/block`, { is_active: isActive });
    return response.data;
  },
};

export default api;