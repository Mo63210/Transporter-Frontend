import axios from 'axios';

const api = axios.create({
  // baseURL: 'http://localhost:8000',
  baseURL: 'https://transporter-backend-gqor.onrender.com',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const userToken = localStorage.getItem('userToken');
    const driverToken = localStorage.getItem('driverToken');
    
    if (userToken) {
      config.headers.Authorization = `Bearer ${userToken}`;
    } else if (driverToken) {
      config.headers.Authorization = `Bearer ${driverToken}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const path = window.location.pathname;
    const isLoginOrRegister =
      path.includes('/login') ||
      path.includes('/register') ||
      path.includes('/driver/login') ||
      path.includes('/driver/register');
    if (
      error.response?.status === 401 &&
      (localStorage.getItem('userToken') || localStorage.getItem('driverToken')) &&
      !isLoginOrRegister
    ) {
      // Only redirect if already authenticated and not on login/register page
      localStorage.removeItem('userToken');
      localStorage.removeItem('driverToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export async function registerUser(data) {
  try {
    // Adjust the endpoint if needed to match your backend
    const response = await api.post('/api/users/register', data);
    return { success: true, ...response.data };
  } catch (error) {
    console.log('registerUser error:', error);
    if (error.response) {
      return { success: false, error: error.response.data.detail || 'Registration failed' };
    }
    return { success: false, error: 'Registration failed' };
  }
}

export default api; 