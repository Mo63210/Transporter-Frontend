// src/components/layout/Navbar.js

import React, { useState, useEffect } from 'react'; // Import useEffect
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { 
    Menu, 
    X, 
    User, 
    Car, 
    MapPin, 
    Calendar,
    LogOut,
    Settings,
    Briefcase,
    LayoutDashboard
} from 'lucide-react';
import NotificationBell from '../NotificationBell';

const Navbar = () => {
    const { user, driver, isAuthenticated, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const { language, toggleLanguage } = useLanguage();
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // THE UPDATE: This effect applies language direction to the whole page
    useEffect(() => {
        document.documentElement.lang = language;
        document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    }, [language]);

    const handleLogout = () => {
        logout();
        navigate('/');
        setIsMenuOpen(false);
    };

    // --- The rest of your Navbar component remains the same ---
    const navItems = [
        { name: 'Home', href: '/' },
        { name: 'Tours', href: '/tours' },
        { name: 'Drivers', href: '/drivers' },
    ];

    const userMenuItems = [
        { name: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard className="w-4 h-4 mr-3" /> },
        { name: 'My Bookings', href: '/my-bookings', icon: <Calendar className="w-4 h-4 mr-3" /> },
        { name: 'Request Pickup', href: '/pickup-request', icon: <MapPin className="w-4 h-4 mr-3" /> },
    ];

    const driverMenuItems = [
        { name: 'Driver Dashboard', href: '/driver/dashboard', icon: <LayoutDashboard className="w-4 h-4 mr-3" /> },
        { name: 'Create Tour', href: '/driver/tours/create', icon: <Car className="w-4 h-4 mr-3" /> },
        { name: 'My Portfolio', href: '/driver/portfolio', icon: <Briefcase className="w-4 h-4 mr-3" /> }
    ];

    return (
        <nav className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">
                    {/* Logo */}
                    <div className="flex items-center">
                        <Link to="/" className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                                <Car className="w-5 h-5 text-white" />
                            </div>
                            <span className="text-xl font-bold text-gray-900 dark:text-white">Transporter</span>
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-8">
                        {navItems
                            .filter(item => !driver || (item.name !== 'Tours' && item.name !== 'Drivers'))
                            .map((item) => (
                                <Link
                                    key={item.name}
                                    to={item.href}
                                    className="text-gray-600 dark:text-gray-200 hover:text-primary-600 dark:hover:text-primary-400 px-3 py-2 text-sm font-medium transition-colors"
                                >
                                    {item.name}
                                </Link>
                            ))}
                    </div>

                    <div className="flex-1 flex justify-end items-center space-x-4">
                        {/* Theme & Language Toggles */}
                        <div className="flex items-center space-x-2">

                            <button
                                onClick={toggleLanguage}
                                className="p-2 w-20 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors font-bold text-sm text-gray-800 dark:text-white"
                                title="Change Language"
                            >
                                {language === 'en' ? 'العربية' : 'English'}
                            </button>
                        </div>

                        {/* Auth Buttons / User Menu */}
                        <div className="hidden md:flex items-center space-x-4">
                            {!isAuthenticated ? (
                                <>
                                    <Link to="/login" className="text-gray-600 dark:text-gray-200 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors">Login</Link>
                                    <Link to="/register" className="btn-primary text-sm">Sign Up</Link>
                                    <Link to="/driver/login" className="btn-outline text-sm">Driver Login</Link>
                                </>
                            ) : (
                                <>
                                    <NotificationBell />
                                    <div className="relative">
                                        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="flex items-center space-x-2 text-gray-700 dark:text-gray-200 hover:text-primary-600 transition-colors">
                                            <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                                                <User className="w-4 h-4 text-primary-600" />
                                            </div>
                                            <span className="text-sm font-medium">{user?.full_name || driver?.full_name}</span>
                                        </button>

                                        {isMenuOpen && (
                                            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 z-50 border border-gray-200 dark:border-gray-700">
                                                {(user ? userMenuItems : driverMenuItems).map(item => (
                                                    <Link key={item.name} to={item.href} className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700" onClick={() => setIsMenuOpen(false)}>
                                                        {item.icon}{item.name}
                                                    </Link>
                                                ))}
                                                <hr className="my-1 border-gray-200 dark:border-gray-700" />
                                                <button onClick={handleLogout} className="flex items-center w-full px-4 py-2 text-sm text-red-600 dark:text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700">
                                                    <LogOut className="w-4 h-4 mr-3" />Logout
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden flex items-center">
                        {isAuthenticated && <NotificationBell />}
                        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="ml-2 text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400">
                            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>
            </div>
            {isMenuOpen && (
                <div className="md:hidden">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-gray-200 dark:border-gray-700">
                        {navItems
                            .filter(item => !driver || (item.name !== 'Tours' && item.name !== 'Drivers'))
                            .map((item) => (
                                <Link key={item.name} to={item.href} className="text-gray-600 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 block px-3 py-2 rounded-md text-base font-medium" onClick={() => setIsMenuOpen(false)}>
                                    {item.name}
                                </Link>
                            ))}
                        {!isAuthenticated ? (
                            <div className="pt-4 space-y-2 border-t border-gray-200 dark:border-gray-700">
                                <Link to="/login" className="text-gray-600 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 block px-3 py-2 rounded-md text-base font-medium" onClick={() => setIsMenuOpen(false)}>Login</Link>
                                <div className="px-3 space-y-2">
                                    <Link to="/register" className="btn-primary block text-center w-full" onClick={() => setIsMenuOpen(false)}>Sign Up</Link>
                                    <Link to="/driver/login" className="btn-outline block text-center w-full" onClick={() => setIsMenuOpen(false)}>Driver Login</Link>
                                </div>
                            </div>
                        ) : (
                            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                                <div className="px-3 mb-3">
                                    <p className="font-medium text-gray-900 dark:text-white">{user?.full_name || driver?.full_name}</p>
                                    <p className="text-sm text-gray-500">{user?.email || driver?.email}</p>
                                </div>
                                <div className="space-y-1">
                                    {(user ? userMenuItems : driverMenuItems).map(item => (
                                        <Link key={item.name} to={item.href} className="flex items-center text-gray-600 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 block px-3 py-3 rounded-md text-base font-medium" onClick={() => setIsMenuOpen(false)}>
                                            {item.icon}{item.name}
                                        </Link>
                                    ))}
                                    <button onClick={handleLogout} className="flex items-center text-red-600 dark:text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700 block w-full text-left px-3 py-3 rounded-md text-base font-medium">
                                        <LogOut className="w-4 h-4 mr-3" />Logout
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;