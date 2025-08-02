// src/pages/drivers/DriverBookings.js

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Calendar, Users, DollarSign, User, Route, CheckCircle, Clock, XCircle, AlertCircle } from 'lucide-react';
import api from '../services/api';

// Reusable component for each booking card
const BookingCard = ({ booking, onComplete }) => {
    // Destructure _id from booking for the key and button actions
    const { _id, tour, passenger, status, number_of_people, total_price, created_at } = booking;

    const formatDate = (dateString) => new Date(dateString).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    const getStatusPill = (status) => {
        const s = status.toLowerCase();
        const baseClasses = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium";
        
        if (s === 'paid' || s === 'upcoming') {
            return <div className={`${baseClasses} bg-blue-100 text-blue-700`}><Clock className="w-3.5 h-3.5"/>{status}</div>;
        }
        if (s === 'completed') {
            return <div className={`${baseClasses} bg-green-100 text-green-700`}><CheckCircle className="w-3.5 h-3.5"/>{status}</div>;
        }
        if (s === 'cancelled') {
            return <div className={`${baseClasses} bg-red-100 text-red-700`}><XCircle className="w-3.5 h-3.5"/>{status}</div>;
        }
        return <div className={`${baseClasses} bg-gray-100 text-gray-700`}><AlertCircle className="w-3.5 h-3.5"/>{status}</div>;
    };

    return (
        <div className="bg-white rounded-2xl shadow-md overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1">
            <div className="p-6">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-sm text-gray-500">Booking Created: {formatDate(created_at)}</p>
                        <h3 className="text-xl font-bold text-gray-900 mt-1">{tour.from_location} → {tour.to_location}</h3>
                    </div>
                    {getStatusPill(status)}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center text-gray-700"><User className="w-4 h-4 mr-2 text-gray-400" /><span className="font-semibold mr-1">Passenger:</span> {passenger?.full_name || 'N/A'}</div>
                    <div className="flex items-center text-gray-700"><Users className="w-4 h-4 mr-2 text-gray-400" /><span className="font-semibold mr-1">Guests:</span> {number_of_people}</div>
                    <div className="flex items-center text-gray-700"><Calendar className="w-4 h-4 mr-2 text-gray-400" /><span className="font-semibold mr-1">Tour Date:</span> {formatDate(tour.departure_time)}</div>
                    <div className="flex items-center text-gray-700"><DollarSign className="w-4 h-4 mr-2 text-gray-400" /><span className="font-semibold mr-1">Total Fare:</span> ${total_price.toFixed(2)}</div>
                </div>
                
                {/* THE UPDATE: "Complete Ride" button section */}
                {['paid', 'upcoming'].includes(status) && (
                    <div className="mt-4 pt-4 border-t border-gray-200 flex justify-end">
                        <button 
                            onClick={() => onComplete(_id)}
                            className="btn-primary flex items-center gap-2 text-sm"
                        >
                            <CheckCircle className="w-4 h-4"/>
                            Complete Ride
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

// Main component for the page
const DriverBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchBookings = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await api.get('/api/bookings/driver-bookings');
            setBookings(response.data);
        } catch (err) {
            console.error("Error fetching bookings:", err);
            toast.error("Could not fetch your bookings.");
            setError("Failed to load bookings. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    // THE UPDATE: Handler function to complete a booking
    const handleCompleteBooking = async (bookingId) => {
        toast.loading("Completing ride...");
        try {
            await api.put(`/api/bookings/${bookingId}/complete`);
            toast.dismiss();
            toast.success("Ride marked as complete!");
            // Refresh the list to show the updated status
            fetchBookings();
        } catch (error) {
            toast.dismiss();
            toast.error(error.response?.data?.detail || "Failed to complete ride.");
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-slate-50 py-10 font-sans">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <Link to="/driver/dashboard" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4 font-medium text-sm">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Dashboard
                    </Link>
                    <h1 className="text-4xl font-bold text-gray-900">My Bookings</h1>
                    <p className="text-gray-600 mt-1">A list of all bookings for your tours.</p>
                </div>
                
                {error && <div className="bg-red-100 text-red-700 p-4 rounded-lg">{error}</div>}

                <div className="space-y-6">
                    {!loading && !error && bookings.length > 0 && (
                        // THE UPDATE: Pass onComplete handler and use booking._id for the key
                        bookings.map(booking => <BookingCard key={booking._id} booking={booking} onComplete={handleCompleteBooking} />)
                    )}

                    {!loading && !error && bookings.length === 0 && (
                        <div className="text-center bg-white rounded-2xl p-12 shadow-md">
                            <Route className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Bookings Found</h3>
                            <p className="text-gray-500 max-w-sm mx-auto">
                                You don't have any bookings for your tours yet. Once a passenger books one of your tours, it will appear here.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DriverBookings;