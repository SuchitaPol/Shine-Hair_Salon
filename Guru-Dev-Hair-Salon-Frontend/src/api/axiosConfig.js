import axios from 'axios';
import { toast } from 'sonner';

const apiClient = axios.create({
  baseURL: 'http://localhost:8080/api', // Adjust if backend port changes
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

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

