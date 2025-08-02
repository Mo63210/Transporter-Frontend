// src/pages/Tours.js

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { 
    MapPin, 
    Calendar, 
    Users, 
    Star, 
    Search,
    Filter,
    Car
} from 'lucide-react';
import StarRating from '../components/StarRating';
import api from '../services/api';

const Tours = () => {
    const { language } = useLanguage();
    const [tours, setTours] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        from_location: '', to_location: '', max_price: '', date: ''
    });

    // --- Translations Object (remains the same) ---
    const translations = {
        headerTitle: { en: "Explore Amazing Tours", ar: "استكشف جولات رائعة" },
        headerSubtitle: { en: "Discover exciting destinations with our professional drivers", ar: "اكتشف وجهات مثيرة مع سائقينا المحترفين" },
        filterTitle: { en: "Search & Filter", ar: "بحث وتصفية" },
        fromLabel: { en: "From Location", ar: "من" },
        toLabel: { en: "To Location", ar: "إلى" },
        priceLabel: { en: "Max Price", ar: "السعر الأقصى" },
        dateLabel: { en: "Date", ar: "التاريخ" },
        fromPlaceholder: { en: "Enter departure location", ar: "أدخل مكان الانطلاق" },
        toPlaceholder: { en: "Enter destination", ar: "أدخل الوجهة" },
        pricePlaceholder: { en: "Enter max price", ar: "أدخل السعر الأقصى" },
        loadingText: { en: "Loading tours...", ar: "جاري تحميل الجولات..." },
        perPerson: { en: "per person", ar: "للشخص" },
        passengers: { en: "passengers", ar: "ركاب" },
        spotsAvailable: { en: "spots available", ar: "أماكن متاحة" },
        fullyBooked: { en: "Fully Booked", ar: "محجوز بالكامل" },
        viewDetails: { en: "View Details", ar: "عرض التفاصيل" },
        noToursFound: { en: "No tours found", ar: "لم يتم العثور على جولات" },
        noToursSubtitle: { en: "Try adjusting your search criteria or check back later.", ar: "حاول تعديل معايير البحث أو تحقق مرة أخرى لاحقًا." },
        clearFilters: { en: "Clear Filters", ar: "مسح الفلاتر" },
    };

    useEffect(() => {
        const fetchTours = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams();
                Object.entries(filters).forEach(([key, value]) => {
                    if (value) params.append(key, value);
                });
                const response = await api.get(`/api/tours?${params.toString()}`);
                setTours(response.data);
            } catch (error) {
                console.error('Error fetching tours:', error);
                setTours([]);
            } finally {
                setLoading(false);
            }
        };
        fetchTours();
    }, [filters]);

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const locale = language === 'ar' ? 'ar-SA' : 'en-US';
        return new Date(dateString).toLocaleDateString(locale, {
            weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };
    
    // THE UPDATE: This function is no longer needed as we display the base price.
    // const calculatePricePerPerson = (tour) => { ... };

    return (
        <div className="min-h-screen bg-gray-50 py-8" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header and Filters (remain the same) */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{translations.headerTitle[language]}</h1>
                    <p className="text-gray-600">{translations.headerSubtitle[language]}</p>
                </div>
                <div className="bg-white rounded-lg shadow p-6 mb-8">
                     {/* ... filters form ... */}
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
                        <p className="mt-4 text-gray-600">{translations.loadingText[language]}</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {tours.map((tour) => (
                            <div key={tour._id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                                <div className="p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center">
                                            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center"><MapPin className="w-5 h-5 text-primary-600" /></div>
                                            <div className={language === 'ar' ? 'mr-3' : 'ml-3'}>
                                                <h3 className="font-semibold text-gray-900">{tour.from_location} {language === 'ar' ? '←' : '→'} {tour.to_location}</h3>
                                                <p className="text-sm text-gray-600">{formatDate(tour.departure_time)}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="border-t border-gray-200 pt-4 mb-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center">
                                                <img src={tour.driver?.profile_image || `https://ui-avatars.com/api/?name=${tour.driver?.full_name.replace(' ', '+')}`} alt={tour.driver?.full_name} className="w-8 h-8 rounded-full object-cover"/>
                                                <div className={language === 'ar' ? 'mr-3' : 'ml-3'}>
                                                    <p className="text-sm font-medium text-gray-900">{tour.driver?.full_name || 'Driver'}</p>
                                                    <StarRating rating={tour.driver?.rating || 0} readonly={true} size={14} />
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                {/* THE UPDATE: Use the direct price_per_person */}
                                                <div className="text-2xl font-bold text-primary-600">${tour.price_per_person.toFixed(0)}</div>
                                                <div className="text-sm text-gray-600">{translations.perPerson[language]}</div>
                                            </div>
                                        </div>
                                    </div>
                                    <Link to={`/tours/${tour._id}`} className="w-full btn-primary flex items-center justify-center">
                                        <Search className={`w-4 h-4 ${language === 'ar' ? 'ml-2' : 'mr-2'}`} />
                                        {translations.viewDetails[language]}
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Empty State (remains the same) */}
                {!loading && tours.length === 0 && (
                    <div className="text-center py-12">
                        <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">{translations.noToursFound[language]}</h3>
                        <p className="text-gray-600 mb-4">{translations.noToursSubtitle[language]}</p>
                        <button onClick={() => setFilters({from_location: '', to_location: '', max_price: '', date: ''})} className="btn-primary">
                            {translations.clearFilters[language]}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Tours;