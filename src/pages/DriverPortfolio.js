// src/pages/drivers/DriverPortfolio.js

import React, { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { User, Car, Calendar, Save, ArrowLeft, Camera, FileText, Languages } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const DriverPortfolio = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [imagePreview, setImagePreview] = useState(null);
    const navigate = useNavigate();
    const fileInputRef = useRef(null);
    const { driver } = useAuth();

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        setValue,
    } = useForm();

    useEffect(() => {
        const fetchPortfolio = async () => {
            setIsFetching(true);
            try {
                const { data } = await api.get('/api/drivers/portfolio');
                
                const formData = {
                    ...data,
                    languages: data.languages?.join(', ') || '',
                    certifications: data.certifications?.join(', ') || '',
                };
                
                reset(formData);
                if (data.profile_image) {
                    setImagePreview(data.profile_image);
                }
            } catch (error) {
                console.error('Error fetching portfolio:', error);
                toast.error('Could not fetch your portfolio data.');
            } finally {
                setIsFetching(false);
            }
        };

        fetchPortfolio();
    }, [reset]);

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result;
                setImagePreview(base64String);
                setValue('profile_image', base64String, { shouldValidate: true });
            };
            reader.readAsDataURL(file);
        } else {
            toast.error('Please select a valid image file.');
        }
    };

    const onSubmit = async (data) => {
        setIsLoading(true);
        try {
            const payload = {
                ...data,
                full_name: driver?.full_name,
                // The profile image is already a base64 string in the form data if updated
            };

            await api.put('/api/drivers/portfolio', payload);
            toast.success('Portfolio updated successfully!');
            navigate('/driver/dashboard');
        } catch (error) {
            toast.error(error.response?.data?.detail || 'Failed to update portfolio');
        } finally {
            setIsLoading(false);
        }
    };

    // --- Reusable Class Strings for Styling ---
    const formLabelClass = "block text-sm font-medium text-gray-700";
    const inputFieldClass = "mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm";
    const formErrorClass = "mt-2 text-sm text-red-600";
    const btnPrimaryClass = "inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50";
    const btnSecondaryClass = "inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500";


    if (isFetching) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-teal-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 py-10">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <button onClick={() => navigate('/driver/dashboard')} className="flex items-center text-gray-600 hover:text-gray-900 mb-6 font-medium text-sm">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Dashboard
                    </button>
                    <div className="text-center">
                        {/* UPDATE: Image is now above the title and shows the driver's photo */}
                        <div className="w-24 h-24 mx-auto rounded-full ring-4 ring-white shadow-lg overflow-hidden mb-4 bg-gray-200 flex items-center justify-center">
                            {imagePreview ? (
                                <img src={imagePreview} alt="Driver" className="h-full w-full object-cover" />
                            ) : (
                                <User className="w-12 h-12 text-gray-400" />
                            )}
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900">Driver Portfolio</h1>
                        <p className="text-md text-gray-600 mt-1">Keep your profile updated to attract more customers.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="bg-white rounded-2xl shadow-lg">
                        <div className="p-8">
                            {/* Personal Details Section */}
                            <fieldset className="space-y-6">
                                <legend className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">Personal Details</legend>
                                
                                <div>
                                    <label className={formLabelClass}><Camera className="w-4 h-4 inline mr-2" />Profile Image</label>
                                    <div className="mt-2 flex items-center space-x-4">
                                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden border">
                                            {imagePreview ? <img src={imagePreview} alt="Profile Preview" className="h-full w-full object-cover" /> : <User className="w-8 h-8 text-gray-400" />}
                                        </div>
                                        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                                        <button type="button" className={btnSecondaryClass} onClick={() => fileInputRef.current.click()}>
                                            Upload Photo
                                        </button>
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="age" className={formLabelClass}><User className="w-4 h-4 inline mr-2" /> Age</label>
                                        <input id="age" type="number" className={inputFieldClass} {...register('age', { required: 'Age is required', valueAsNumber: true, min: { value: 18, message: 'Must be at least 18' }})}/>
                                        {errors.age && <p className={formErrorClass}>{errors.age.message}</p>}
                                    </div>
                                    <div>
                                        <label htmlFor="experience_years" className={formLabelClass}><Calendar className="w-4 h-4 inline mr-2" /> Years of Experience</label>
                                        <input id="experience_years" type="number" className={inputFieldClass} {...register('experience_years', { required: 'Experience is required', valueAsNumber: true, min: { value: 0, message: 'Experience cannot be negative' }})}/>
                                        {errors.experience_years && <p className={formErrorClass}>{errors.experience_years.message}</p>}
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="bio" className={formLabelClass}>Your Bio</label>
                                    <textarea id="bio" rows={4} className={inputFieldClass} placeholder="Tell passengers about yourself, your experience, and what makes you a great driver..."
                                        {...register('bio', { required: 'Bio is required', maxLength: { value: 500, message: 'Bio cannot exceed 500 characters' } })}
                                    />
                                    {errors.bio && <p className={formErrorClass}>{errors.bio.message}</p>}
                                </div>
                            </fieldset>
                            
                            {/* Vehicle Information Section */}
                            <fieldset className="mt-10 space-y-6">
                                <legend className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">Vehicle Information</legend>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div>
                                        <label htmlFor="car_model" className={formLabelClass}><Car className="w-4 h-4 inline mr-2" /> Car Model</label>
                                        <input id="car_model" type="text" className={inputFieldClass} {...register('car_model', { required: 'Car model is required' })}/>
                                        {errors.car_model && <p className={formErrorClass}>{errors.car_model.message}</p>}
                                    </div>
                                    <div>
                                        <label htmlFor="car_year" className={formLabelClass}><Car className="w-4 h-4 inline mr-2" /> Car Year</label>
                                        <input id="car_year" type="number" className={inputFieldClass} {...register('car_year', { required: 'Car year is required', valueAsNumber: true, max: { value: new Date().getFullYear() + 1, message: 'Car year cannot be in the future' }})}/>
                                        {errors.car_year && <p className={formErrorClass}>{errors.car_year.message}</p>}
                                    </div>
                                    <div>
                                        <label htmlFor="car_color" className={formLabelClass}><Car className="w-4 h-4 inline mr-2" /> Car Color</label>
                                        <input id="car_color" type="text" className={inputFieldClass} {...register('car_color', { required: 'Car color is required' })}/>
                                        {errors.car_color && <p className={formErrorClass}>{errors.car_color.message}</p>}
                                    </div>
                                </div>
                            </fieldset>

                             {/* Professional Details Section */}
                            <fieldset className="mt-10 space-y-6">
                                <legend className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">Professional Details</legend>
                                <div>
                                    <label htmlFor="languages" className={formLabelClass}><Languages className="w-4 h-4 inline mr-2" />Languages Spoken (comma-separated)</label>
                                    <input id="languages" type="text" className={inputFieldClass} placeholder="e.g., Arabic, English, French" {...register('languages', { required: 'Languages are required' })}/>
                                    {errors.languages && <p className={formErrorClass}>{errors.languages.message}</p>}
                                </div>
                                <div>
                                    <label htmlFor="certifications" className={formLabelClass}><FileText className="w-4 h-4 inline mr-2" />Certifications (comma-separated)</label>
                                    <input id="certifications" type="text" className={inputFieldClass} placeholder="e.g., Tourism License, First Aid Certified" {...register('certifications')}/>
                                </div>
                            </fieldset>
                        </div>
                        
                        {/* Submit Button */}
                        <div className="flex justify-end space-x-4 p-6 bg-gray-50 rounded-b-2xl border-t">
                            <button type="button" onClick={() => navigate('/driver/dashboard')} className={btnSecondaryClass}>Cancel</button>
                            <button type="submit" disabled={isLoading} className={btnPrimaryClass}>
                                {isLoading ? (
                                    <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>Saving...</>
                                ) : (
                                    <><Save className="w-5 h-5 mr-2" />Save Portfolio</>
                                )}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default DriverPortfolio;