// src/pages/drivers/DriverDashboard.js

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
    Car, DollarSign, Star, Calendar, MapPin, Users, Settings, Plus, ClipboardList, 
    CheckCircle, Clock, ChevronRight, ToggleRight, ToggleLeft, ShieldCheck, Route 
} from 'lucide-react';
import api from '../services/api';

// --- Reusable Sub-Components ---

const StatCard = ({ icon, title, value, color, bgColor }) => (
    <div className="bg-white rounded-2xl p-6 shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex items-center gap-5">
        <div className={`p-4 rounded-full ${bgColor}`}>
            {React.cloneElement(icon, { className: `w-8 h-8 ${color}` })}
        </div>
        <div>
            <p className="text-3xl font-bold text-gray-800">{value}</p>
            <p className="text-sm text-gray-500">{title}</p>
        </div>
    </div>
);

const ActivityItem = ({ icon, title, date, status, details, type }) => {
    const getStatusPill = (status) => {
        const s = status?.toLowerCase();
        if (s === 'completed') {
            return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1.5" />Completed</span>;
        }
        if (s === 'pending') {
            return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800"><Clock className="w-3 h-3 mr-1.5" />Pending</span>;
        }
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">{status}</span>;
    };

    return (
        <li className="relative flex gap-x-4">
            <div className="absolute left-0 top-0 flex w-8 justify-center -bottom-4">
                 <div className="w-px bg-gray-200"></div>
            </div>
            <div className={`relative flex h-8 w-8 flex-none items-center justify-center rounded-full ${type === 'pickup' ? 'bg-teal-50' : 'bg-sky-50'}`}>
                {icon}
            </div>
            <div className="flex-auto py-1.5">
                <div className="flex items-center justify-between gap-x-4">
                    <p className="text-base font-semibold text-gray-800">{title}</p>
                    {getStatusPill(status)}
                </div>
                <p className="text-sm text-gray-500 mt-1">{date} - <span className="font-medium text-gray-600">{details}</span></p>
            </div>
        </li>
    );
};

const PortfolioCard = () => (
    <div className="bg-white rounded-2xl p-6 shadow-md text-center">
        <div className="flex justify-center mb-4">
            <div className="relative w-20 h-20 flex items-center justify-center">
                <ShieldCheck className="w-full h-full text-teal-100" />
                <Settings className="w-10 h-10 text-teal-500 absolute" />
            </div>
        </div>
        <h2 className="text-xl font-bold text-gray-800">Your Driver Portfolio</h2>
        <p className="text-sm text-gray-500 mt-2 mb-5">Keep your profile, vehicle details, and documents up to date.</p>
        <Link to="/driver/portfolio" className="w-full block bg-teal-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-teal-600 transition-colors duration-300">
            Manage Portfolio
        </Link>
    </div>
);


// --- Main Dashboard Component ---

const DriverDashboard = () => {
  const { driver } = useAuth();
  const [stats, setStats] = useState({ totalTrips: 0, totalEarnings: 0, averageRating: 0, thisMonth: 0 });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(false);
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    if (driver) {
      fetchDashboardData();
    }
    setCurrentDate(new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
  }, [driver]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsResponse, activityResponse] = await Promise.all([
        api.get('/api/drivers/stats'),
        api.get('/api/drivers/recent-activity')
      ]);
      await new Promise(res => setTimeout(res, 600)); // Simulate loading
      setStats(statsResponse.data);
      setRecentActivity(activityResponse.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setStats({ totalTrips: 0, totalEarnings: 0, averageRating: 0, thisMonth: 0 });
      setRecentActivity([]);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { title: 'Find Pickup Requests', icon: <ClipboardList className="w-6 h-6 text-teal-600" />, link: '/driver/pickup-request' },
    { title: 'Create a New Tour', icon: <Route className="w-6 h-6 text-teal-600" />, link: '/driver/tours/create' },
    { title: 'Manage Tour Bookings', icon: <Users className="w-6 h-6 text-teal-600" />, link: '/driver/bookings' },
    { title: 'Earnings & Payouts', icon: <DollarSign className="w-6 h-6 text-teal-600" />, link: '/driver/earnings' }
  ];

  const formatCurrency = (amount) => amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  const formatDate = (dateString) => new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-14 w-14 border-b-2 border-teal-600 mx-auto"></div>
          <p className="mt-5 text-gray-600 text-xl font-medium">Crafting Your Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <main className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-10">
            <div>
                <h1 className="text-4xl font-bold text-gray-900">Driver Dashboard</h1>
                <p className="text-gray-500 mt-2 text-lg">{currentDate}</p>
            </div>
            <div className="flex items-center gap-4 mt-4 md:mt-0">
                <button 
                  onClick={() => setIsOnline(!isOnline)}
                  className={`flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-full font-bold transition-all duration-300 ${isOnline ? 'bg-green-500 text-white shadow-lg shadow-green-500/30' : 'bg-white text-gray-700 shadow-sm'}`}
                >
                  {isOnline ? <ToggleRight className="w-6 h-6"/> : <ToggleLeft className="w-6 h-6"/>}
                  {isOnline ? 'Online' : 'Offline'}
                </button>
            </div>
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <StatCard icon={<DollarSign/>} title="Total Earnings" value={formatCurrency(stats.totalEarnings)} color="text-green-600" bgColor="bg-green-100"/>
                    <StatCard icon={<Car/>} title="Total Trips" value={stats.totalTrips} color="text-sky-600" bgColor="bg-sky-100"/>
                    <StatCard icon={<Star/>} title="Average Rating" value={stats.averageRating.toFixed(1)} color="text-amber-600" bgColor="bg-amber-100"/>
                    <StatCard icon={<Calendar/>} title="Tours This Month" value={stats.thisMonth} color="text-violet-600" bgColor="bg-violet-100"/>
                </div>

                {/* Recent Activity Timeline */}
                <div className="bg-white rounded-2xl p-6 shadow-md">
                    <h2 className="text-xl font-bold text-gray-800 mb-6">Recent Activity</h2>
                    {recentActivity.length > 0 ? (
                        <ul className="space-y-2">
                            {recentActivity.map((activity) => (
                                <ActivityItem
                                    key={activity.id}
                                    type={activity.type}
                                    icon={activity.type === 'pickup' ? <Car className="w-5 h-5 text-teal-600" /> : <MapPin className="w-5 h-5 text-sky-600" />}
                                    title={activity.title}
                                    date={formatDate(activity.date)}
                                    status={activity.status}
                                    details={activity.details}
                                />
                            ))}
                        </ul>
                    ) : (
                        <div className="text-center py-12">
                            <Route className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-gray-800 mb-2">Ready for the Road</h3>
                            <p className="text-gray-500 max-w-sm mx-auto">Your recent trips and tour activities will be tracked here once you get started.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Right Column (Sidebar) */}
            <div className="lg:col-span-4 space-y-8">
                <PortfolioCard />
                <div className="bg-white rounded-2xl p-6 shadow-md">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
                    <ul className="space-y-3">
                       {quickActions.map((action) => (
                           <li key={action.title}>
                               <Link to={action.link} className="flex items-center p-4 rounded-xl bg-gray-50 hover:bg-teal-50 hover:shadow-inner transition-all duration-300 group">
                                   <div className="p-3 bg-white rounded-lg shadow-sm">
                                      {action.icon}
                                   </div>
                                   <div className="ml-4 flex-grow">
                                        <h3 className="font-bold text-gray-800 group-hover:text-teal-700">{action.title}</h3>
                                   </div>
                                   <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-teal-600 transition-colors" />
                               </Link>
                           </li>
                       ))}
                    </ul>
                </div>
            </div>
        </div>
      </main>
    </div>
  );
};

export default DriverDashboard;