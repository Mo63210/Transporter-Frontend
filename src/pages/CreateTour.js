import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
  MapPin, 
  Calendar, 
  Users, 
  DollarSign,
  Save,
  ArrowLeft
} from 'lucide-react';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import api from '../services/api';

const CreateTour = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [departureTime, setDepartureTime] = useState(new Date());
  const [returnTime, setReturnTime] = useState(new Date());
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const tourData = {
        ...data,
        departure_time: departureTime.toISOString(),
        return_time: returnTime.toISOString(),
        price_per_person: parseFloat(data.price_per_person),
        max_capacity: parseInt(data.max_capacity)
      };

      const response = await api.post('/api/tours', tourData);
      
      if (response.status === 200) {
        toast.success('Tour created successfully!');
        navigate('/driver/dashboard');
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create tour');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/driver/dashboard')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </button>
          
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center">
                <MapPin className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Create New Tour
            </h1>
            <p className="text-gray-600">
              Set up a new tour route for passengers to book
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* From Location */}
            <div>
              <label htmlFor="from_location" className="form-label">
                <MapPin className="w-4 h-4 inline mr-2" />
                From Location
              </label>
              <input
                id="from_location"
                type="text"
                className="input-field"
                placeholder="Enter departure location"
                {...register('from_location', {
                  required: 'From location is required',
                  minLength: {
                    value: 3,
                    message: 'Location must be at least 3 characters',
                  },
                })}
              />
              {errors.from_location && (
                <p className="mt-1 text-sm text-red-600">{errors.from_location.message}</p>
              )}
            </div>

            {/* To Location */}
            <div>
              <label htmlFor="to_location" className="form-label">
                <MapPin className="w-4 h-4 inline mr-2" />
                To Location
              </label>
              <input
                id="to_location"
                type="text"
                className="input-field"
                placeholder="Enter destination"
                {...register('to_location', {
                  required: 'To location is required',
                  minLength: {
                    value: 3,
                    message: 'Location must be at least 3 characters',
                  },
                })}
              />
              {errors.to_location && (
                <p className="mt-1 text-sm text-red-600">{errors.to_location.message}</p>
              )}
            </div>

            {/* Departure Time */}
            <div>
              <label htmlFor="departure_time" className="form-label">
                <Calendar className="w-4 h-4 inline mr-2" />
                Departure Time
              </label>
              <DatePicker
                selected={departureTime}
                onChange={(date) => setDepartureTime(date)}
                showTimeSelect
                timeFormat="HH:mm"
                timeIntervals={15}
                dateFormat="MMMM d, yyyy h:mm aa"
                minDate={new Date()}
                className="input-field w-full"
                placeholderText="Select departure date and time"
              />
            </div>

            {/* Return Time */}
            <div>
              <label htmlFor="return_time" className="form-label">
                <Calendar className="w-4 h-4 inline mr-2" />
                Return Time (Optional)
              </label>
              <DatePicker
                selected={returnTime}
                onChange={(date) => setReturnTime(date)}
                showTimeSelect
                timeFormat="HH:mm"
                timeIntervals={15}
                dateFormat="MMMM d, yyyy h:mm aa"
                minDate={departureTime}
                className="input-field w-full"
                placeholderText="Select return date and time"
              />
            </div>

            {/* Max Capacity */}
            <div>
              <label htmlFor="max_capacity" className="form-label">
                <Users className="w-4 h-4 inline mr-2" />
                Maximum Capacity
              </label>
              <select
                id="max_capacity"
                className="input-field"
                {...register('max_capacity', {
                  required: 'Maximum capacity is required',
                })}
              >
                <option value="">Select maximum capacity</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'person' : 'people'}
                  </option>
                ))}
              </select>
              {errors.max_capacity && (
                <p className="mt-1 text-sm text-red-600">{errors.max_capacity.message}</p>
              )}
            </div>

            {/* Price Per Person */}
            <div>
              <label htmlFor="price_per_person" className="form-label">
                <DollarSign className="w-4 h-4 inline mr-2" />
                Price Per Person
              </label>
              <input
                id="price_per_person"
                type="number"
                step="0.01"
                min="0"
                className="input-field"
                placeholder="Enter price per person"
                {...register('price_per_person', {
                  required: 'Price per person is required',
                  min: {
                    value: 0,
                    message: 'Price must be positive',
                  },
                })}
              />
              {errors.price_per_person && (
                <p className="mt-1 text-sm text-red-600">{errors.price_per_person.message}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="form-label">
                Description
              </label>
              <textarea
                id="description"
                rows={4}
                className="input-field"
                placeholder="Describe your tour, highlights, and any special features..."
                {...register('description')}
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4 pt-6">
              <button
                type="button"
                onClick={() => navigate('/driver/dashboard')}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary flex items-center"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Create Tour
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Information Cards */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <MapPin className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="ml-3 font-semibold text-gray-900">Popular Routes</h3>
            </div>
            <p className="text-gray-600">
              Create tours for popular destinations like Petra, Dead Sea, and Jerash.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <DollarSign className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="ml-3 font-semibold text-gray-900">Flexible Pricing</h3>
            </div>
            <p className="text-gray-600">
              Set competitive prices and adjust based on demand and season.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
              <h3 className="ml-3 font-semibold text-gray-900">Group Tours</h3>
            </div>
            <p className="text-gray-600">
              Offer group tours for families and friends traveling together.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateTour; 