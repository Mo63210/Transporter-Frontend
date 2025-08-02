import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const registerDriver = async (data) => {
  try {
    // The endpoint should match your backend route for driver registration
    const response = await api.post('/api/drivers/register', data);
    // Assuming a successful registration doesn't automatically log the driver in
    return { success: true, ...response.data };
  } catch (error) {
    console.error('Driver registration API error:', error.response);
    return {
      success: false,
      error: error.response?.data?.detail || 'Registration failed',
    };
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [driver, setDriver] = useState(null);
  const [loading, setLoading] = useState(true);

  const verifyToken = async (token, userType) => {
    try {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      if (userType === 'user') {
        const response = await api.get('/api/users/me');
        setUser(response.data);
        setDriver(null);
      } else if (userType === 'driver') {
        const response = await api.get('/api/drivers/me');
        setDriver(response.data);
        setUser(null);
      }
      return true;
    } catch (error) {
      console.error('Token verification failed:', error);
      if (userType === 'user') localStorage.removeItem('userToken');
      if (userType === 'driver') localStorage.removeItem('driverToken');
      delete api.defaults.headers.common['Authorization'];
      setUser(null);
      setDriver(null);
      return false;
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      const userToken = localStorage.getItem('userToken');
      const driverToken = localStorage.getItem('driverToken');
      
      if (userToken) {
        await verifyToken(userToken, 'user');
      } else if (driverToken) {
        await verifyToken(driverToken, 'driver');
      }
      
      setLoading(false);
    };
    initializeAuth();
  }, []);

  const loginUser = async (email, password) => {
    // This function is correct
    try {
      const response = await api.post('/api/users/login', { email, password });
      const { access_token, user: userData } = response.data;
      localStorage.setItem('userToken', access_token);
      localStorage.removeItem('driverToken');
      api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      setUser(userData);
      setDriver(null);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Login failed' 
      };
    }
  };

  const loginDriver = async (email, password) => {
    // **FIX:** Restored the try/catch block and state updates
    try {
      const response = await api.post('/api/drivers/login', { email, password });
      const { access_token, driver: driverData } = response.data;

      localStorage.setItem('driverToken', access_token);
      localStorage.removeItem('userToken');
      api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      
      // **Set the driver state with the received driver object**
      setDriver(driverData); 
      setUser(null);
      
      // **Return a success object**
      return { success: true };
    } catch (error) {
      // **Log the error and return a failure object**
      console.error('Driver login API error:', error.response);
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Login failed' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('driverToken');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
    setDriver(null);
  };

  const isAuthenticated = !!user || !!driver;

  const value = {
    user,
    driver,
    registerDriver,
    loading,
    isAuthenticated,
    loginUser,
    loginDriver,
    logout,

  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};