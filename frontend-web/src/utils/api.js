// src/utils/api.js

import axios from 'axios';

const api = axios.create({
  // Puxa a URL base do .env (VITE_API_URL=http://localhost:3000/api)
  baseURL: import.meta.env.VITE_API_URL, 
  headers: {
    'Content-Type': 'application/json',
  },
});

// Este interceptor só adiciona o token se ele existir, mas a rota /saloes é pública
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;