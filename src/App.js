// src/App.js

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';

// Layout Components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import DriverLogin from './pages/auth/DriverLogin';
import DriverRegister from './pages/auth/DriverRegister';
import Dashboard from './pages/Dashboard';
import DriverDashboard from './pages/DriverDashboard';
import PickupRequest from './pages/PickupRequest';
import Tours from './pages/Tours';
import TourDetails from './pages/TourDetails';
import CreateTour from './pages/CreateTour';
import DriverPortfolio from './pages/DriverPortfolio';
import SearchDrivers from './pages/SearchDrivers';
import MyBookings from './pages/MyBookings';
import DriverBookings from './pages/DriverBookings';
import DriverPickupRequest from './pages/DriverPickupRequest';
import MyPickupRequests from './pages/MyPickupRequests';
import TrackDriver from './pages/TrackDriver'; // Import the new page
// Components
import LiveChat from './components/LiveChat';

// Protected Route Component (remains the same)
const ProtectedRoute = ({ children, userType = 'user' }) => {
    const { user, driver, loading } = useAuth();
  
    if (loading) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      );
    }
  
    if (userType === 'user' && !user) {
      return <Navigate to="/login" replace />;
    }
  
    if (userType === 'driver' && !driver) {
      return <Navigate to="/driver/login" replace />;
    }
  
    return children;
};

// Public Route Component (remains the same)
const PublicRoute = ({ children }) => {
    // ...
    const { user, driver, loading } = useAuth();
  
    if (loading) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      );
    }
  
    if (user) {
      return <Navigate to="/dashboard" replace />;
    }
  
    if (driver) {
      return <Navigate to="/driver/dashboard" replace />;
    }
  
    return children;
};

const AppContent = () => {
    return (
        <Router>
            <div className="flex flex-col min-h-screen">
                <Navbar />
                <main className="flex-grow">
                    <Routes>
                        {/* Public Routes */}
                        <Route path="/" element={<Home />} />
                        <Route path="/tours" element={<Tours />} />
                        <Route path="/tours/:id" element={<TourDetails />} />
                        <Route path="/drivers" element={<SearchDrivers />} />
                        
                        {/* Auth Routes */}
                        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
                        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
                        <Route path="/driver/login" element={<PublicRoute><DriverLogin /></PublicRoute>} />
                        <Route path="/driver/register" element={<PublicRoute><DriverRegister /></PublicRoute>} />
                        
                        {/* Protected User Routes */}
                        <Route path="/dashboard" element={<ProtectedRoute userType="user"><Dashboard /></ProtectedRoute>} />
                        <Route path="/pickup-request" element={<ProtectedRoute userType="user"><PickupRequest /></ProtectedRoute>} />
                        <Route path="/my-pickup-requests" element={<ProtectedRoute userType="user"><MyPickupRequests /></ProtectedRoute>} />
                        <Route path="/my-bookings" element={<ProtectedRoute userType="user"><MyBookings /></ProtectedRoute>} />
                        {/* NEW ROUTE for tracking a driver */}
                        <Route path="/track-driver/:bookingId" element={<ProtectedRoute userType="user"><TrackDriver /></ProtectedRoute>} />
                        
                        {/* Protected Driver Routes */}
                        <Route path="/driver/dashboard" element={<ProtectedRoute userType="driver"><DriverDashboard /></ProtectedRoute>} />
                        <Route path="/driver/tours/create" element={<ProtectedRoute userType="driver"><CreateTour /></ProtectedRoute>} />
                        <Route path="/driver/portfolio" element={<ProtectedRoute userType="driver"><DriverPortfolio /></ProtectedRoute>} />
                        <Route path="/driver/bookings" element={<ProtectedRoute userType="driver"><DriverBookings /></ProtectedRoute>} />
                        <Route path="/driver/pickup-request" element={<ProtectedRoute userType="driver"><DriverPickupRequest /></ProtectedRoute>} />
                        
                        {/* Catch all route */}
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </main>
                <Footer />
                <LiveChat />
            </div>
        </Router>
    );
};

const App = () => {
    return (
        <ThemeProvider>
            <LanguageProvider>
                <AuthProvider>
                    <AppContent />
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            duration: 4000,
                            style: {
                                background: '#363636',
                                color: '#fff',
                            },
                        }}
                    />
                </AuthProvider>
            </LanguageProvider>
        </ThemeProvider>
    );
};

export default App;