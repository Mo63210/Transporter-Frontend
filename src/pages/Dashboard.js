// src/pages/Dashboard.js

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext'; // Import the language hook
import { 
    Car, 
    MapPin, 
    Calendar, 
    Star, 
    TrendingUp,
    Plus,
    History
} from 'lucide-react';
import api from '../services/api';

const Dashboard = () => {
    const { user } = useAuth();
    const { language } = useLanguage(); // Use the language hook
    const [stats, setStats] = useState({ totalRides: 0, totalSpent: 0, averageRating: 0, thisMonth: 0 });
    const [recentBookings, setRecentBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    // --- Translations Object ---
    const translations = {
        welcome: { en: `Welcome back, ${user?.full_name}!`, ar: `!أهلاً بعودتك، ${user?.full_name}` },
        subtitle: { en: "Here's what's happening with your account", ar: "إليك آخر المستجدات في حسابك" },
        totalRides: { en: 'Total Rides', ar: 'إجمالي الرحلات' },
        totalSpent: { en: 'Total Spent', ar: 'إجمالي الإنفاق' },
        avgRating: { en: 'Avg Rating', ar: 'متوسط التقييم' },
        thisMonth: { en: 'This Month', ar: 'هذا الشهر' },
        quickActions: { en: 'Quick Actions', ar: 'إجراءات سريعة' },
        getStarted: { en: 'Get Started', ar: 'ابدأ الآن' },
        recentActivity: { en: 'Recent Activity', ar: 'النشاط الأخير' },
        noRecentActivity: { en: 'No recent activity', ar: 'لا يوجد نشاط حديث' },
        startBooking: { en: 'Start by booking your first ride or tour', ar: 'ابدأ بحجز أول رحلة أو جولة لك' },
        bookFirstRide: { en: 'Book Your First Ride', ar: 'احجز رحلتك الأولى' },
        loading: { en: 'Loading dashboard...', ar: 'جاري تحميل لوحة التحكم...' },
        actions: {
            requestPickup: {
                title: { en: 'Request Pickup', ar: 'طلب توصيلة' },
                description: { en: 'Book a pickup from anywhere', ar: 'احجز توصيلة من أي مكان' }
            },
            browseTours: {
                title: { en: 'Browse Tours', ar: 'تصفح الجولات' },
                description: { en: 'Explore exciting destinations', ar: 'استكشف وجهات مثيرة' }
            },
            myTourBookings: {
                title: { en: 'My Tour Bookings', ar: 'حجوزات جولاتي' },
                description: { en: 'View all your tour bookings', ar: 'عرض كل حجوزات جولاتك' }
            },
            myPickupRequests: {
                title: { en: 'My Pickup Requests', ar: 'طلبات التوصيل الخاصة بي' },
                description: { en: 'View your pickup history', ar: 'عرض سجل توصيلاتك' }
            }
        }
    };

    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);
            try {
                const [statsResponse, bookingsResponse] = await Promise.all([
                    api.get('/api/users/stats'),
                    api.get('/api/bookings/my-bookings')
                ]);
                setStats(statsResponse.data);
                const sorted = bookingsResponse.data
                    .filter(b => b.status !== 'refunded')
                    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                    .slice(0, 5);
                setRecentBookings(sorted);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    const quickActions = [
        { ...translations.actions.requestPickup, icon: <Car className="w-6 h-6" />, link: '/pickup-request', color: 'bg-primary-500' },
        { ...translations.actions.browseTours, icon: <MapPin className="w-6 h-6" />, link: '/tours', color: 'bg-green-500' },
        { ...translations.actions.myTourBookings, icon: <History className="w-6 h-6" />, link: '/my-bookings', color: 'bg-blue-500' },
        { ...translations.actions.myPickupRequests, icon: <Calendar className="w-6 h-6" />, link: '/my-pickup-requests', color: 'bg-yellow-500' }
    ];
    
    const formatDate = (dateString) => {
        if (!dateString) return '';
        const locale = language === 'ar' ? 'ar-SA' : 'en-US';
        return new Date(dateString).toLocaleDateString(locale, {
            weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">{translations.loading[language]}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">{translations.welcome[language]}</h1>
                    <p className="text-gray-600 mt-2">{translations.subtitle[language]}</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-lg shadow p-6 flex items-center">
                        <div className="p-2 bg-primary-100 rounded-lg"><Car className="w-6 h-6 text-primary-600" /></div>
                        <div className={language === 'ar' ? 'mr-4' : 'ml-4'}>
                            <p className="text-sm font-medium text-gray-600">{translations.totalRides[language]}</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.totalRides}</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6 flex items-center">
                        <div className="p-2 bg-green-100 rounded-lg"><TrendingUp className="w-6 h-6 text-green-600" /></div>
                        <div className={language === 'ar' ? 'mr-4' : 'ml-4'}>
                            <p className="text-sm font-medium text-gray-600">{translations.totalSpent[language]}</p>
                            <p className="text-2xl font-bold text-gray-900">${stats.totalSpent}</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6 flex items-center">
                        <div className="p-2 bg-yellow-100 rounded-lg"><Star className="w-6 h-6 text-yellow-600" /></div>
                        <div className={language === 'ar' ? 'mr-4' : 'ml-4'}>
                            <p className="text-sm font-medium text-gray-600">{translations.avgRating[language]}</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.averageRating}</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6 flex items-center">
                        <div className="p-2 bg-blue-100 rounded-lg"><Calendar className="w-6 h-6 text-blue-600" /></div>
                        <div className={language === 'ar' ? 'mr-4' : 'ml-4'}>
                            <p className="text-sm font-medium text-gray-600">{translations.thisMonth[language]}</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.thisMonth}</p>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="mb-8">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">{translations.quickActions[language]}</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {quickActions.map((action, index) => (
                            <Link key={index} to={action.link} className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
                                <div className="flex items-center mb-4">
                                    <div className={`p-3 rounded-lg ${action.color} text-white`}>{action.icon}</div>
                                    <div className={language === 'ar' ? 'mr-4' : 'ml-4'}>
                                        <h3 className="text-lg font-semibold text-gray-900">{action.title[language]}</h3>
                                        <p className="text-sm text-gray-600">{action.description[language]}</p>
                                    </div>
                                </div>
                                <div className="flex items-center text-primary-600">
                                    <Plus className="w-4 h-4" />
                                    <span className={`text-sm font-medium ${language === 'ar' ? 'mr-1' : 'ml-1'}`}>{translations.getStarted[language]}</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-lg shadow">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h2 className="text-xl font-semibold text-gray-900">{translations.recentActivity[language]}</h2>
                    </div>
                    <div className="p-6">
                        {recentBookings.length > 0 ? (
                            <div className="space-y-4">
                                {recentBookings.map((booking) => (
                                    <div key={booking._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                                        <div className="flex items-center">
                                            <div className="p-2 rounded-lg bg-primary-100"><Car className="w-5 h-5 text-primary-600" /></div>
                                            <div className={language === 'ar' ? 'mr-4' : 'ml-4'}>
                                                <h3 className="font-medium text-gray-900">{booking.tour?.from_location || '...'} → {booking.tour?.to_location || '...'}</h3>
                                                <p className="text-sm text-gray-600">{formatDate(booking.created_at)}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-lg font-semibold text-gray-900">${booking.total_price}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <Car className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">{translations.noRecentActivity[language]}</h3>
                                <p className="text-gray-600 mb-4">{translations.startBooking[language]}</p>
                                <Link to="/pickup-request" className="btn-primary">{translations.bookFirstRide[language]}</Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;