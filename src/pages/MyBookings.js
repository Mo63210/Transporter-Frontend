// src/pages/MyBookings.js

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext'; // Import language hook
import { toast } from 'react-hot-toast';
import { 
    Calendar, MapPin, Clock, User, Star, CheckCircle, XCircle, AlertCircle, Map, X
} from 'lucide-react';
import api from '../services/api';
import StarRating from '../components/StarRating';

const MyBookings = () => {
    const { user } = useAuth();
    const { language } = useLanguage(); // Use language hook
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const navigate = useNavigate();

    const [showRatingModal, setShowRatingModal] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [rating, setRating] = useState(0);

    // --- Translations Object ---
    const translations = {
        title: { en: "My Bookings", ar: "حجوزاتي" },
        subtitle: { en: "View and manage all your tour bookings", ar: "عرض وإدارة جميع حجوزات جولاتك" },
        all: { en: "All", ar: "الكل" },
        upcoming: { en: "Upcoming", ar: "القادمة" },
        completed: { en: "Completed", ar: "المكتملة" },
        cancelled: { en: "Cancelled", ar: "الملغاة" },
        driverPending: { en: "Driver details pending", ar: "تفاصيل السائق معلقة" },
        showOnMap: { en: "Show on Map", ar: "عرض على الخريطة" },
        cancel: { en: "Cancel", ar: "إلغاء" },
        rateDriver: { en: "Rate Driver", ar: "تقييم السائق" },
        rated: { en: "Rated", ar: "تم التقييم" },
        noBookings: { en: "No Bookings Found", ar: "لم يتم العثور على حجوزات" },
        noBookingsSubtitle: { en: "You currently have no bookings.", ar: "ليس لديك أي حجوزات حاليًا." },
        noFilteredBookings: { en: "You have no", ar: "ليس لديك حجوزات" },
        bookings_plural: { en: "bookings.", ar: "."},
        modalTitle: { en: "Rate Your Ride", ar: "قيّم رحلتك" },
        modalSubtitle: { en: "How was your trip with", ar: "كيف كانت رحلتك مع" },
        submitRating: { en: "Submit Rating", ar: "إرسال التقييم" },
        confirmCancel: { en: "Are you sure you want to cancel this booking?", ar: "هل أنت متأكد من رغبتك في إلغاء هذا الحجز؟" },
        cancelling: { en: "Cancelling booking...", ar: "جاري إلغاء الحجز..." },
        cancelSuccess: { en: "Booking cancelled successfully.", ar: "تم إلغاء الحجز بنجاح." },
        cancelError: { en: "Failed to cancel booking.", ar: "فشل إلغاء الحجز." },
        ratingError: { en: "Please select a rating from 1 to 5 stars.", ar: "يرجى تحديد تقييم من 1 إلى 5 نجوم." },
        submittingRating: { en: "Submitting rating...", ar: "جاري إرسال التقييم..." },
        ratingSuccess: { en: "Thank you for your feedback!", ar: "شكراً لملاحظاتك!" },
        ratingSubmitError: { en: "Failed to submit rating.", ar: "فشل إرسال التقييم." },
        fetchError: { en: "Could not fetch your bookings.", ar: "ไม่สามารถดึงข้อมูลการจองของคุณได้" },
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const response = await api.get('/api/bookings/my-bookings');
            setBookings(response.data);
        } catch (error) {
            console.error('Error fetching bookings:', error);
            toast.error(translations.fetchError[language]);
        } finally {
            setLoading(false);
        }
    };

    const handleCancelBooking = async (bookingId) => {
        if (!window.confirm(translations.confirmCancel[language])) return;
        try {
            toast.loading(translations.cancelling[language]);
            await api.put(`/api/bookings/${bookingId}/cancel`);
            toast.dismiss();
            toast.success(translations.cancelSuccess[language]);
            fetchBookings();
        } catch (error) {
            toast.dismiss();
            toast.error(error.response?.data?.detail || translations.cancelError[language]);
        }
    }
    
    const handleOpenRatingModal = (booking) => {
        setSelectedBooking(booking);
        setRating(0);
        setShowRatingModal(true);
    };

    const handleRatingSubmit = async (e) => {
        e.preventDefault();
        if (rating === 0) {
            toast.error(translations.ratingError[language]);
            return;
        }
        toast.loading(translations.submittingRating[language]);
        try {
            await api.post(`/api/drivers/${selectedBooking.driver._id}/rate`, {
                booking_id: selectedBooking._id,
                rating: rating
            });
            toast.dismiss();
            toast.success(translations.ratingSuccess[language]);
            setShowRatingModal(false);
            setSelectedBooking(null);
            fetchBookings();
        } catch (error) {
            toast.dismiss();
            toast.error(error.response?.data?.detail || translations.ratingSubmitError[language]);
        }
    };

    const getStatusPill = (status) => {
        const s = status.toLowerCase();
        const baseClasses = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium";
        if (s === 'completed') return <div className={`${baseClasses} bg-green-100 text-green-700`}><CheckCircle className="w-3.5 h-3.5"/>{translations.completed[language]}</div>;
        if (s === 'paid' || s === 'upcoming') return <div className={`${baseClasses} bg-blue-100 text-blue-700`}><Clock className="w-3.5 h-3.5"/>{translations.upcoming[language]}</div>;
        if (s === 'cancelled') return <div className={`${baseClasses} bg-red-100 text-red-700`}><XCircle className="w-3.5 h-3.5"/>{translations.cancelled[language]}</div>;
        return <div className={`${baseClasses} bg-gray-100 text-gray-700`}><AlertCircle className="w-3.5 h-3.5"/>{status}</div>;
    };
    
    const filteredBookings = bookings.filter(booking => {
        if (filter === 'all') return true;
        if (filter === 'upcoming') return ['paid', 'upcoming'].includes(booking.status);
        return booking.status === filter;
    });

    const formatDate = (dateString) => {
        if (!dateString) return "Date not available";
        const locale = language === 'ar' ? 'ar-SA' : 'en-US';
        return new Date(dateString).toLocaleDateString(locale, {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div></div>;

    return (
        <div className="min-h-screen bg-gray-50 py-8" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">{translations.title[language]}</h1>
                    <p className="text-gray-600">{translations.subtitle[language]}</p>
                </div>
                
                <div className="bg-white rounded-lg shadow p-4 mb-6">
                    <div className="flex space-x-2 sm:space-x-4">
                        {[
                            { key: 'all', label: translations.all[language] },
                            { key: 'upcoming', label: translations.upcoming[language] },
                            { key: 'completed', label: translations.completed[language] },
                            { key: 'cancelled', label: translations.cancelled[language] }
                        ].map((tab) => (
                            <button key={tab.key} className={`px-3 sm:px-4 py-2 rounded-lg font-medium text-sm transition-colors ${filter === tab.key ? 'bg-teal-100 text-teal-700' : 'text-gray-600 hover:bg-gray-100'}`} onClick={() => setFilter(tab.key)}>
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {filteredBookings.length > 0 ? (
                    <div className="space-y-4">
                        {filteredBookings.map((booking) => (
                            <div key={booking._id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                                <div className="p-6">
                                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4">
                                        <div className="flex items-center mb-3 sm:mb-0">
                                            <div className="p-2 rounded-lg bg-teal-100"><MapPin className="w-5 h-5 text-teal-600" /></div>
                                            <div className={language === 'ar' ? 'mr-4' : 'ml-4'}>
                                                <h3 className="font-semibold text-gray-900">{booking.tour?.from_location || "N/A"} {language === 'ar' ? '←' : '→'} {booking.tour?.to_location || "N/A"}</h3>
                                                <p className="text-sm text-gray-600">{formatDate(booking.tour?.departure_time)}</p>
                                            </div>
                                        </div>
                                        <div className="text-right w-full sm:w-auto">
                                            <div className="text-2xl font-bold text-teal-600">${booking.total_price.toFixed(2)}</div>
                                            {getStatusPill(booking.status)}
                                        </div>
                                    </div>
                                    <div className="border-t border-gray-200 pt-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center">
                                                <img src={booking.driver?.profile_image || `https://ui-avatars.com/api/?name=${booking.driver?.full_name.replace(' ', '+')}`} alt={booking.driver?.full_name} className="w-10 h-10 rounded-full object-cover"/>
                                                <div className={language === 'ar' ? 'mr-3' : 'ml-3'}>
                                                    <p className="font-medium text-gray-900">{booking.driver?.full_name || translations.driverPending[language]}</p>
                                                    <div className="flex items-center text-sm text-gray-600"><Star className="w-4 h-4 text-yellow-400 fill-current" /><span className={language === 'ar' ? 'mr-1' : 'ml-1'}>{booking.driver?.rating ?? 'N/A'}</span></div>
                                                </div>
                                            </div>
                                            <div className="flex space-x-2" dir="ltr">
                                                {['paid', 'upcoming'].includes(booking.status) && (
                                                    <>
                                                        <button onClick={() => navigate(`/track-driver/${booking._id}`, { state: { bookingDetails: booking } })} className="btn-primary-outline text-sm flex items-center gap-2"><Map className="w-4 h-4" /> {translations.showOnMap[language]}</button>
                                                        <button onClick={() => handleCancelBooking(booking._id)} className="btn-secondary text-sm">{translations.cancel[language]}</button>
                                                    </>
                                                )}
                                                {booking.status === 'completed' && !booking.is_rated && (
                                                    <button onClick={() => handleOpenRatingModal(booking)} className="btn-primary text-sm flex items-center gap-2"><Star className="w-4 h-4" /> {translations.rateDriver[language]}</button>
                                                )}
                                                {booking.status === 'completed' && booking.is_rated && (
                                                    <p className="text-sm font-medium text-green-600 flex items-center gap-2"><CheckCircle className="w-4 h-4"/> {translations.rated[language]}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center bg-white rounded-lg shadow-lg p-12">
                        <Calendar className="w-12 h-12 text-gray-300 mx-auto" />
                        <h3 className="mt-4 text-lg font-medium text-gray-900">{translations.noBookings[language]}</h3>
                        <p className="mt-1 text-sm text-gray-500">
                           {filter === 'all' ? translations.noBookingsSubtitle[language] : `${translations.noFilteredBookings[language]} ${translations[filter][language]} ${translations.bookings_plural[language]}`}
                        </p>
                    </div>
                )}
            </div>


          {showRatingModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                  <div className="bg-white rounded-lg shadow-xl p-8 max-w-sm w-full relative" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                      <button className={`absolute top-4 ${language === 'ar' ? 'left-4' : 'right-4'} text-gray-400 hover:text-gray-800`} onClick={() => setShowRatingModal(false)}><X/></button>
                      <h2 className="text-2xl font-bold mb-2 text-center">{translations.modalTitle[language]}</h2>
                      <p className="text-center text-gray-600 mb-6">{translations.modalSubtitle[language]} {selectedBooking.driver.full_name}؟</p>
                      <form onSubmit={handleRatingSubmit}>
                          <div className="flex justify-center mb-6">
                              {/* This will now work correctly with the updated StarRating component */}
                              <StarRating rating={rating} onRating={setRating} size={36} />
                          </div>
                          <button type="submit" className="w-full btn-primary">{translations.submitRating[language]}</button>
                      </form>
                  </div>
              </div>
          )}
        </div>
    );
};

export default MyBookings;