import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Car, 
  MapPin, 
  Clock, 
  Star, 
  Shield, 
  Users, 
  Calendar,
  ArrowRight,
  CheckCircle
} from 'lucide-react';

const Home = () => {
  const { user, driver, isAuthenticated } = useAuth();

  const features = [
    {
      icon: <Car className="w-6 h-6" />,
      title: "Reliable Pickup Service",
      description: "Get picked up from anywhere in the city with our professional drivers."
    },
    {
      icon: <MapPin className="w-6 h-6" />,
      title: "Exciting Tours",
      description: "Explore amazing destinations with our curated tour packages."
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: "24/7 Availability",
      description: "Book rides and tours anytime, anywhere with instant confirmation."
    },
    {
      icon: <Star className="w-6 h-6" />,
      title: "Verified Drivers",
      description: "All our drivers are verified and rated by passengers."
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Safe & Secure",
      description: "Your safety is our priority with real-time tracking and insurance."
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Group Bookings",
      description: "Perfect for groups with flexible capacity options."
    }
  ];

  const stats = [
    { number: "1000+", label: "Happy Customers" },
    { number: "500+", label: "Verified Drivers" },
    { number: "50+", label: "Destinations" },
    { number: "24/7", label: "Support" }
  ];

  const getActionButton = () => {
    if (isAuthenticated) {
      if (user) {
        return (
          <Link
            to="/dashboard"
            className="bg-white text-primary-600 hover:bg-gray-100 font-semibold py-3 px-8 rounded-lg transition-colors duration-200 flex items-center justify-center"
          >
            Go to Dashboard
            <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
        );
      } else if (driver) {
        return (
          <Link
            to="/driver/dashboard"
            className="bg-white text-primary-600 hover:bg-gray-100 font-semibold py-3 px-8 rounded-lg transition-colors duration-200 flex items-center justify-center"
          >
            Go to Dashboard
            <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
        );
      }
    }
    
    return (
      <Link
        to="/register"
        className="bg-white text-primary-600 hover:bg-gray-100 font-semibold py-3 px-8 rounded-lg transition-colors duration-200 flex items-center justify-center"
      >
        Get Started
        <ArrowRight className="w-5 h-5 ml-2" />
      </Link>
    );
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-600 to-primary-800 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <h1 className="text-4xl md:text-6xl font-bold leading-tight">
                Your Journey
                <span className="block text-primary-200">Starts Here</span>
              </h1>
              <p className="text-xl text-primary-100 max-w-lg">
                Book reliable pickup services and exciting tours with professional drivers. 
                Experience convenience, safety, and adventure all in one platform.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                {getActionButton()}

                {/* ✅ FIX: Only show this button if a driver is NOT logged in */}
                {!driver && (
                  <Link
                    to="/tours"
                    className="border-2 border-white text-white hover:bg-white hover:text-primary-600 font-semibold py-3 px-8 rounded-lg transition-colors duration-200 flex items-center justify-center"
                  >
                    Explore Tours
                  </Link>
                )}
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="relative">
                <div className="absolute inset-0 bg-primary-500 rounded-2xl transform rotate-3"></div>
                <div className="relative bg-white rounded-2xl p-8 shadow-2xl">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                        <Car className="w-6 h-6 text-primary-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Pickup Request</h3>
                        <p className="text-sm text-gray-600">From: Amman Airport</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-6 h-6 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Driver Assigned</h3>
                        <p className="text-sm text-gray-600">Ahmed - 4.8★</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <MapPin className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">On the Way</h3>
                        <p className="text-sm text-gray-600">ETA: 5 minutes</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Transporter?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We provide the best pickup and tour services with professional drivers and excellent customer support.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, index) => (
              <div key={index}>
                <div className="text-3xl md:text-4xl font-bold text-white mb-2">
                  {stat.number}
                </div>
                <div className="text-primary-100">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Ready to Start Your Journey?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of satisfied customers who trust Transporter for their transportation needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!isAuthenticated ? (
              <>
                <Link
                  to="/register"
                  className="btn-primary text-lg px-8 py-3"
                >
                  Sign Up Now
                </Link>
                <Link
                  to="/driver/register"
                  className="btn-outline text-lg px-8 py-3"
                >
                  Become a Driver
                </Link>
              </>
            ) : (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {user ? (
                  <Link
                    to="/dashboard"
                    className="btn-primary text-lg px-8 py-3"
                  >
                    Go to Dashboard
                  </Link>
                ) : (
                  <Link
                    to="/driver/dashboard"
                    className="btn-primary text-lg px-8 py-3"
                  >
                    Go to Dashboard
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;