import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
  Car, 
  MapPin, 
  Calendar, 
  Users, 
  Clock,
  MessageSquare,
  ArrowRight
} from 'lucide-react';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import api from '../services/api';

const PickupRequest = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [pickupTime, setPickupTime] = useState(new Date());
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const carTypes = [
    'Sedan',
    'SUV',
    'Modern Car',
    'Luxury Car',
    'Van',
    'Pickup Truck'
  ];
const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const requestData = {
        ...data,
        number_of_people: parseInt(data.number_of_people, 10),
        pickup_time: pickupTime.toISOString(),
      };

      const response = await api.post('/api/pickup/request', requestData);
      
      if (response.status === 200 || response.status === 201) { // Also check for 201 Created
        toast.success('Pickup request submitted successfully!');
        navigate('/my-requests'); // Navigate to the requests list to see the new one
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to submit pickup request');
    } finally {
      setIsLoading(false);
    }
  };

 return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center">
              <Car className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Request a Pickup
          </h1>
          <p className="text-gray-600">
            Tell us where you need to be picked up and we'll find you a driver
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Pickup Location */}
            <div>
              <label htmlFor="pickup_location" className="form-label">
                <MapPin className="w-4 h-4 inline mr-2" />
                Pickup Location
              </label>
              <input
                id="pickup_location"
                type="text"
                className="input-field"
                placeholder="Enter pickup address or landmark"
                {...register('pickup_location', {
                  required: 'Pickup location is required',
                  minLength: {
                    value: 5,
                    message: 'Location must be at least 5 characters',
                  },
                })}
              />
              {errors.pickup_location && (
                <p className="mt-1 text-sm text-red-600">{errors.pickup_location.message}</p>
              )}
            </div>

            {/* Destination */}
            <div>
              <label htmlFor="destination" className="form-label">
                <MapPin className="w-4 h-4 inline mr-2" />
                Destination
              </label>
              <input
                id="destination"
                type="text"
                className="input-field"
                placeholder="Enter destination address"
                {...register('destination', {
                  required: 'Destination is required',
                  minLength: {
                    value: 5,
                    message: 'Destination must be at least 5 characters',
                  },
                })}
              />
              {errors.destination && (
                <p className="mt-1 text-sm text-red-600">{errors.destination.message}</p>
              )}
            </div>

            {/* Pickup Time */}
            <div>
              <label htmlFor="pickup_time" className="form-label">
                <Calendar className="w-4 h-4 inline mr-2" />
                Pickup Time
              </label>
              <DatePicker
                selected={pickupTime}
                onChange={(date) => setPickupTime(date)}
                showTimeSelect
                timeFormat="HH:mm"
                timeIntervals={15}
                dateFormat="MMMM d, yyyy h:mm aa"
                minDate={new Date()}
                className="input-field w-full"
                placeholderText="Select pickup date and time"
              />
            </div>

            {/* Number of People */}
            <div>
              <label htmlFor="number_of_people" className="form-label">
                <Users className="w-4 h-4 inline mr-2" />
                Number of Passengers
              </label>
              <select
                id="number_of_people"
                className="input-field"
                {...register('number_of_people', {
                  required: 'Number of people is required',
                })}
              >
                <option value="">Select number of passengers</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'person' : 'people'}
                  </option>
                ))}
              </select>
              {errors.number_of_people && (
                <p className="mt-1 text-sm text-red-600">{errors.number_of_people.message}</p>
              )}
            </div>

            {/* Preferred Car Type */}
            <div>
              <label htmlFor="preferred_car_type" className="form-label">
                <Car className="w-4 h-4 inline mr-2" />
                Preferred Car Type
              </label>
              <select
                id="preferred_car_type"
                className="input-field"
                {...register('preferred_car_type', {
                  required: 'Car type is required',
                })}
              >
                <option value="">Select car type</option>
                {carTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.preferred_car_type && (
                <p className="mt-1 text-sm text-red-600">{errors.preferred_car_type.message}</p>
              )}
            </div>

            {/* Allow Other Passengers */}
            <div className="flex items-center">
              <input
                id="allow_other_passengers"
                type="checkbox"
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                {...register('allow_other_passengers')}
              />
              <label htmlFor="allow_other_passengers" className="ml-2 block text-sm text-gray-900">
                Allow driver to pick up other passengers along the way
              </label>
            </div>

            {/* Special Requests */}
            <div>
              <label htmlFor="special_requests" className="form-label">
                <MessageSquare className="w-4 h-4 inline mr-2" />
                Special Requests (Optional)
              </label>
              <textarea
                id="special_requests"
                rows={4}
                className="input-field"
                placeholder="Any special requirements or requests..."
                {...register('special_requests')}
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4 pt-6">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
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
                    <Clock className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Request
                    <ArrowRight className="w-4 h-4 ml-2" />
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
              <div className="p-2 bg-primary-100 rounded-lg">
                <Clock className="w-5 h-5 text-primary-600" />
              </div>
              <h3 className="ml-3 font-semibold text-gray-900">Quick Response</h3>
            </div>
            <p className="text-gray-600">
              Get matched with a driver within minutes of submitting your request.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Car className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="ml-3 font-semibold text-gray-900">Verified Drivers</h3>
            </div>
            <p className="text-gray-600">
              All our drivers are verified and rated by previous passengers.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <MapPin className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="ml-3 font-semibold text-gray-900">Real-time Tracking</h3>
            </div>
            <p className="text-gray-600">
              Track your driver's location in real-time for peace of mind.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PickupRequest; 