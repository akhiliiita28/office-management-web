import axios from 'axios';
import { store } from '../app/store'; // Adjust path to your Redux store if needed
import { logout } from '../features/auth/authSlice'; // Adjust path to your auth slice
import { BASE_URL } from './apiPath';

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000, // 10-second timeout to prevent infinite hanging
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// REQUEST INTERCEPTOR: Automatically attach token
axiosInstance.interceptors.request.use(
  (config) => {
    const state = store.getState();
    const token = state.auth?.token;
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// RESPONSE INTERCEPTOR: Global Error Handling
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // 401 Unauthorized -> Token expired or invalid
      if (error.response.status === 401) {
        store.dispatch(logout());
        // Optional: Redirect to login without full page reload if using React Router navigate
        window.location.href = '/login';
      } 
      // 500 Server Error
      else if (error.response.status === 500) {
        console.error('Server error. Please try again later.');
      }
    } else if (error.code === 'ECONNABORTED') {
      console.error('Request timeout. Please check your internet connection.');
    }
    
    return Promise.reject(error);
  }
);

export default axiosInstance;