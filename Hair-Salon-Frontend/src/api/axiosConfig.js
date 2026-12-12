import axios from 'axios';
import { toast } from 'sonner';
import i18n from '../i18n';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`, // Adjust if backend port changes
});

// Request interceptor to add token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add language header to every request
apiClient.interceptors.request.use(
  (config) => {
    const lang = i18n.language || 'en';
    config.headers['Accept-Language'] = lang;
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Global error handler
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    let errorMessage = 'An unexpected error occurred';
    
    if (error.response) {
      // Backend returned an error response (4xx, 5xx)
      errorMessage = error.response.data?.message || `Server Error: ${error.response.status}`;
    } else if (error.request) {
      // Request was made but no response was received
      errorMessage = 'Backend server is not reachable. Please check if it is running.';
    } else {
      // Something else happened
      errorMessage = error.message;
    }

    toast.error(errorMessage, {
      id: 'global-api-error', // Use fixed ID to prevent toast spam
      duration: 5000,
    });

    return Promise.reject(error);
  }
);

export default apiClient;

