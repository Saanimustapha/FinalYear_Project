import axios from "axios";
import { getToken } from "../tokenStorage";

const client = axios.create({
  baseURL: "http://localhost:8000",
});

// Add request interceptor to include auth token
client.interceptors.request.use(
  (config) => {
    const token = getToken();
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    console.log('Token available:', !!token);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('Authorization header set');
    } else {
      console.log('No token found in localStorage');
    }
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
client.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.status, error.response?.data, error.config?.url);
    if (error.response?.status === 401) {
      console.log('401 Unauthorized - removing token and redirecting to login');
      // Token expired or invalid, redirect to login
      localStorage.removeItem('edugaze_token');
      window.location.href = '/';
    } else if (error.response?.status === 403 &&
               error.response?.data?.detail?.includes('Email not verified')) {
      console.log('403 Forbidden - Email not verified, redirecting to verification');
      // Email not verified, redirect to verification page
      localStorage.removeItem('edugaze_token');
      window.location.href = '/verify';
    }
    return Promise.reject(error);
  }
);

export default client;


