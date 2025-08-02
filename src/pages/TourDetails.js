// src/pages/TourDetails.js

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { toast } from 'react-hot-toast';
import { 
    MapPin, Calendar, Users, Star, DollarSign, Car, User, Clock, X, ArrowLeft, Tag
} from 'lucide-react';
import StarRating from '../components/StarRating';
import api from '../services/api';

const TourDetails = () => {
    const { id } = useParams();
    // THE FIX: Get user and language from their correct respective hooks
    const { user } = useAuth();
    const { language } = useLanguage();
    const navigate = useNavigate();
    const [tour, setTour] = useState(null);
    const [loading, setLoading] = useState(true);
    const [bookingData, setBookingData] = useState({ number_of_people: 1 });
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentType, setPaymentType] = useState('visa');
    const [bookingLoading, setBookingLoading] = useState(false);

    // State for Discount Feature
    const [discountCode, setDiscountCode] = useState('');
    const [appliedDiscount, setAppliedDiscount] = useState(null);
    const [finalPrice, setFinalPrice] = useState(0);

    const translations = {
        backToTours: { en: "Back to All Tours", ar: "العودة إلى كل الجولات" },
        tourNotFound: { en: "Tour Not Found", ar: "الجولة غير موجودة" },
        tourNotFoundSubtitle: { en: "The tour you're looking for might have been removed or does not exist.", ar: "الجولة التي تبحث عنها قد تكون حذفت أو غير موجودة." },
        cityTour: { en: "City Tour", ar: "جولة في المدينة" },
        departure: { en: "Departure", ar: "الانطلاق" },
        return: { en: "Return", ar: "العودة" },
        capacity: { en: "Capacity", ar: "السعة" },
        passengers: { en: "passengers", ar: "ركاب" },
        vehicle: { en: "Vehicle", ar: "المركبة" },
        tourDescription: { en: "Tour Description", ar: "وصف الجولة" },
        yourDriver: { en: "Your Driver", ar: "سائقك" },
        trips: { en: "trips", ar: "رحلات" },
        perPerson: { en: "/ person", ar: "/ للشخص" },
        numPeople: { en: "Number of People", ar: "عدد الأشخاص" },
        person: { en: "person", ar: "شخص" },
        people: { en: "people", ar: "أشخاص" },
        spotsRemaining: { en: "spots remaining", ar: "أماكن متبقية" },
        fullyBooked: { en: "This tour is fully booked.", ar: "هذه الجولة محجوزة بالكامل." },
        bookNow: { en: "Book Now", ar: "احجز الآن" },
        confirmBooking: { en: "Confirm Booking", ar: "تأكيد الحجز" },
        paymentMethod: { en: "Payment Method", ar: "طريقة الدفع" },
        payLater: { en: "Pay Later (Cash)", ar: "الدفع لاحقاً (نقداً)" },
        cancel: { en: "Cancel", ar: "إلغاء" },
        processing: { en: "Processing...", ar: "جاري المعالجة..." },
        pay: { en: "Pay", ar: "ادفع" },
        discountCode: { en: "Discount Code", ar: "كود الخصم" },
        enterCode: { en: "Enter code", ar: "أدخل الكود" },
        apply: { en: "Apply", ar: "تطبيق" },
        totalPrice: { en: "Total Price:", ar: "السعر الإجمالي:" },
        discountApplied: { en: "Discount Applied!", ar: "تم تطبيق الخصم!" },
        invalidCode: { en: "Invalid or expired code.", ar: "الكود غير صالح أو منتهي الصلاحية." },
    };
    
    useEffect(() => {
        const fetchTourDetails = async () => {
            setLoading(true);
            try {
                const response = await api.get(`/api/tours/${id}`);
                setTour(response.data);
            } catch (error) {
                console.error('Error fetching tour details:', error);
                toast.error('Failed to load tour details.');
                setTour(null);
            } finally {
                setLoading(false);
            }
        };
        fetchTourDetails();
    }, [id]);

    useEffect(() => {
        if (tour) {
            const basePrice = tour.price_per_person * bookingData.number_of_people;
            let discountedPrice = basePrice;
            if (appliedDiscount) {
                if (appliedDiscount.is_percent) {
                    discountedPrice -= basePrice * (appliedDiscount.amount / 100);
                } else {
                    discountedPrice -= appliedDiscount.amount;
                }
            }
            setFinalPrice(Math.max(0, discountedPrice));
        }
    }, [tour, bookingData.number_of_people, appliedDiscount]);

    const handleApplyDiscount = async () => {
        if (!discountCode) {
            toast.error("Please enter a discount code.");
            return;
        }
        try {
            const response = await api.get(`/api/discounts/validate/${discountCode}`);
            setAppliedDiscount(response.data);
            toast.success(`${translations.discountApplied[language]} "${response.data.code}"`);
        } catch (error) {
            setAppliedDiscount(null);
            toast.error(error.response?.data?.detail || translations.invalidCode[language]);
        }
    };

    const handleBooking = () => {
        if (!user) {
            toast.error('Please log in to book this tour.');
            navigate('/login');
            return;
        }
        setShowPaymentModal(true);
    };

    const handlePaymentSubmit = async (e) => {
        e.preventDefault();
        setBookingLoading(true);
        try {
            const bookingDataToSend = {
                ...bookingData,
                tour_id: id,
                total_price: finalPrice,
                payment_type: paymentType,
                discount_code: appliedDiscount ? appliedDiscount.code : null
            };
            const response = await api.post('/api/bookings', bookingDataToSend);
            if (response.status === 200 || response.status === 201) {
                toast.success('Booking successful!');
                setShowPaymentModal(false);
                navigate('/my-bookings');
            }
        } catch (error) {
            toast.error(error.response?.data?.detail || 'Booking failed.');
        } finally {
            setBookingLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const locale = language === 'ar' ? 'ar-SA' : 'en-US';
        return new Date(dateString).toLocaleDateString(locale, {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    }

    const DetailItem = ({ icon, label, value }) => (
        <div className="flex items-start">
            <div className="flex-shrink-0 w-6 h-6 text-gray-400">{icon}</div>
            <div className={language === 'ar' ? 'mr-3' : 'ml-3'}>
                <p className="font-semibold text-gray-800">{label}</p>
                <p className="text-gray-600">{value}</p>
            </div>
        </div>
    );
    
    if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div></div>;

    if (!tour) return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-center p-4">
            <div>
                <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">{translations.tourNotFound[language]}</h3>
                <p className="text-gray-600 mb-6">{translations.tourNotFoundSubtitle[language]}</p>
                <button onClick={() => navigate('/tours')} className="btn-primary">{translations.backToTours[language]}</button>
            </div>
        </div>
    );

    const availableSpots = tour.max_capacity - tour.current_capacity;

    return (
        <div className="min-h-screen bg-slate-50 py-12 font-sans" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                <Link to="/tours" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6 font-medium text-sm">
                    <ArrowLeft className={language === 'ar' ? 'ml-2' : 'mr-2'} /> {translations.backToTours[language]}
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                        <div className="bg-white rounded-2xl shadow-lg p-8">
                            <div className="mb-6">
                                <p className="text-sm font-semibold text-teal-600">{tour.tour_type || translations.cityTour[language]}</p>
                                <h1 className="text-4xl font-bold text-gray-900 mt-1">{tour.from_location} {language === 'ar' ? '←' : '→'} {tour.to_location}</h1>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-8 mb-6">
                                <DetailItem icon={<Calendar />} label={translations.departure[language]} value={formatDate(tour.departure_time)} />
                                {tour.return_time && <DetailItem icon={<Clock />} label={translations.return[language]} value={formatDate(tour.return_time)} />}
                                <DetailItem icon={<Users />} label={translations.capacity[language]} value={`${tour.current_capacity} / ${tour.max_capacity} ${translations.passengers[language]}`} />
                                <DetailItem icon={<Car />} label={translations.vehicle[language]} value={tour.driver?.car_model || 'Standard Sedan'} />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">{translations.tourDescription[language]}</h3>
                                <p className="text-gray-600 leading-relaxed">{tour.description}</p>
                            </div>
                        </div>
                        {tour.driver && <div className="bg-white rounded-2xl shadow-lg p-8">
                            <h3 className="text-xl font-bold text-gray-900 mb-4">{translations.yourDriver[language]}</h3>
                            <div className="flex items-center">
                                <img src={tour.driver.profile_image || `https://ui-avatars.com/api/?name=${tour.driver.full_name.replace(' ', '+')}`} alt={tour.driver.full_name} className="w-16 h-16 rounded-full object-cover" />
                                <div className={language === 'ar' ? 'mr-4' : 'ml-4'}>
                                    <h4 className="font-bold text-lg text-gray-900">{tour.driver.full_name}</h4>
                                    <div className="flex items-center text-sm mt-1">
                                        <StarRating rating={tour.driver.rating || 0} readonly={true} size={16} />
                                        <span className={language === 'ar' ? 'mr-2' : 'ml-2'}>• {tour.driver.total_trips || 0} {translations.trips[language]}</span>
                                    </div>
                                </div>
                            </div>
                        </div>}
                    </div>
                    
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-28">
                            <div className="text-3xl font-bold text-gray-900 mb-1">
                                ${tour.price_per_person.toFixed(2)}
                                <span className={`text-base font-normal text-gray-600 ${language === 'ar' ? 'mr-1' : 'ml-1'}`}>{translations.perPerson[language]}</span>
                            </div>
                            <hr className="my-4"/>
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="people" className="block text-sm font-medium text-gray-700">{translations.numPeople[language]}</label>
                                    <select id="people" className="input-field w-full mt-1" value={bookingData.number_of_people} onChange={(e) => setBookingData({ ...bookingData, number_of_people: parseInt(e.target.value) })} disabled={availableSpots <= 0}>
                                        {Array.from({ length: availableSpots }, (_, i) => i + 1).map((num) => (
                                            <option key={num} value={num}>{num} {num === 1 ? translations.person[language] : translations.people[language]}</option>
                                        ))}
                                    </select>
                                </div>
                                
                                <div>
                                     <label htmlFor="discount" className="block text-sm font-medium text-gray-700">{translations.discountCode[language]}</label>
                                     <div className="mt-1 flex rounded-md shadow-sm">
                                        <input type="text" id="discount" className="input-field flex-1 rounded-none rounded-l-md" placeholder={translations.enterCode[language]} value={discountCode} onChange={(e) => setDiscountCode(e.target.value.toUpperCase())} disabled={!!appliedDiscount} />
                                        <button type="button" onClick={handleApplyDiscount} disabled={!!appliedDiscount} className={`inline-flex items-center px-3 ${language === 'ar' ? 'rounded-l-md border-r-0' : 'rounded-r-md border-l-0'} border border-gray-300 bg-gray-50 text-sm text-gray-600 hover:bg-gray-100 disabled:bg-gray-200 disabled:cursor-not-allowed`}>
                                            {translations.apply[language]}
                                        </button>
                                     </div>
                                </div>
                                
                                <hr className="my-2"/>
                                
                                <div className="flex justify-between items-center font-bold text-xl">
                                    <span>{translations.totalPrice[language]}</span>
                                    <div>
                                        {appliedDiscount && <span className="text-gray-500 line-through mr-2 text-base font-normal">${(tour.price_per_person * bookingData.number_of_people).toFixed(2)}</span>}
                                        <span className="text-teal-600">${finalPrice.toFixed(2)}</span>
                                    </div>
                                </div>
                                
                                <hr className="my-2"/>
                                
                                <div className={`px-4 py-3 rounded-lg text-sm font-semibold ${availableSpots > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                    {availableSpots > 0 ? `${availableSpots} ${translations.spotsRemaining[language]}` : translations.fullyBooked[language]}
                                </div>
                                <button onClick={handleBooking} disabled={availableSpots <= 0} className="w-full btn-primary">{translations.bookNow[language]}</button>
                            </div>
                        </div>
                    </div>
                </div>

                {showPaymentModal && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full relative" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                        <button className={`absolute top-4 ${language === 'ar' ? 'left-4' : 'right-4'} text-gray-400 hover:text-gray-800`} onClick={() => setShowPaymentModal(false)}><X/></button>
                        <h2 className="text-2xl font-bold mb-6">{translations.confirmBooking[language]}</h2>
                        <form onSubmit={handlePaymentSubmit}>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">{translations.paymentMethod[language]}</label>
                                <select className="input-field w-full mt-1" value={paymentType} onChange={e => setPaymentType(e.target.value)} required>
                                    <option value="visa">Visa</option>
                                    <option value="wallet">Wallet</option>
                                    <option value="cash">{translations.payLater[language]}</option>
                                </select>
                            </div>
                            <div className="mt-6 flex justify-end space-x-3">
                                <button type="button" className="btn-secondary" onClick={() => setShowPaymentModal(false)} disabled={bookingLoading}>{translations.cancel[language]}</button>
                                <button type="submit" className="btn-primary" disabled={bookingLoading}>
                                    {bookingLoading ? translations.processing[language] : `${translations.pay[language]} $${finalPrice.toFixed(2)}`}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>}
            </div>
        </div>
    );
};

export default TourDetails;