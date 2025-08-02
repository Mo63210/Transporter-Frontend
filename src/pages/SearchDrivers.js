// SearchDrivers.js

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Star, MapPin, Car, User, Phone, X, Briefcase, Languages, BadgeCheck } from 'lucide-react';
import StarRating from '../components/StarRating';
import api from '../services/api';
import { useDebounce } from '../hooks/useDebounce'; // Assuming a debounce hook for better performance

const SearchDrivers = () => {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    name: '',
    location: '',
    car_type: '',
    min_rating: ''
  });
  const [selectedDriver, setSelectedDriver] = useState(null);
  
  // Use a debounce hook to prevent API calls on every keystroke
  const debouncedFilters = useDebounce(filters, 500);

  useEffect(() => {
    const fetchDrivers = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        // Use debounced filters for the API call
        Object.entries(debouncedFilters).forEach(([key, value]) => {
          if (value) params.append(key, value);
        });

        // The single /api/drivers endpoint can now handle search via query params
        // You might need to update your backend to handle these filters in the aggregation
        const response = await api.get(`/api/drivers?${params.toString()}`);
        setDrivers(response.data);
      } catch (error) {
        console.error('Error fetching drivers:', error);
        setDrivers([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDrivers();
  }, [debouncedFilters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header and Filters (No changes needed here) */}
        
        {/* Drivers Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading drivers...</p>
          </div>
        ) : drivers.length === 0 ? (
          <div className="text-center py-12">
            <Search className="w-12 h-12 mx-auto text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">No Drivers Found</h3>
            <p className="mt-1 text-sm text-gray-500">Try adjusting your search filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {drivers.map((driver) => (
              <div key={driver.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer group" onClick={() => setSelectedDriver(driver)}>
                <div className="p-6">
                  {/* Driver Header with Image */}
                  <div className="flex items-center mb-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden border-2 border-white ring-2 ring-primary-200">
                      {driver.portfolio?.profile_image ? (
                        <img src={driver.portfolio.profile_image} alt={driver.full_name} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-8 h-8 text-primary-600" />
                      )}
                    </div>
                    <div className="ml-4 flex-1">
                      <h3 className="font-semibold text-gray-900 text-lg group-hover:text-primary-600 transition-colors">
                        {driver.full_name}
                      </h3>
                      <div className="flex items-center">
                        <StarRating rating={driver.rating || 0} readonly={true} size={14} />
                        <span className="text-sm text-gray-500 ml-2">({driver.total_trips || 0} trips)</span>
                      </div>
                    </div>
                  </div>
                  {/* Driver Details */}
                  <div className="space-y-2 text-gray-600">
                    <div className="flex items-center text-sm"><Car className="w-4 h-4 mr-2 text-gray-400" />{driver.car_type}</div>
                    <div className="flex items-center text-sm"><MapPin className="w-4 h-4 mr-2 text-gray-400" />{driver.working_area}</div>
                    {driver.portfolio?.bio && (
                       <p className="text-sm pt-2 text-gray-500 line-clamp-2">{driver.portfolio.bio}</p>
                    )}
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                    {driver.portfolio_completed ? (
                      <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold flex items-center">
                        <BadgeCheck className="w-4 h-4 mr-1.5"/> Verified Portfolio
                      </div>
                    ) : (
                      <div className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-bold">Portfolio Pending</div>
                    )}
                     <div className="text-sm font-semibold text-primary-600">View Profile</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Driver Details Modal */}
        {selectedDriver && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" onClick={() => setSelectedDriver(null)}>
            <div className="bg-white rounded-lg shadow-xl m-4 max-w-lg w-full relative transform transition-all" onClick={(e) => e.stopPropagation()}>
                <div className="p-6">
                    <button className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 transition-colors" onClick={() => setSelectedDriver(null)}><X className="w-6 h-6" /></button>
                    {/* Modal Header */}
                    <div className="flex items-center mb-6">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden border-2 border-white ring-4 ring-primary-200">
                           {selectedDriver.portfolio?.profile_image ? (
                            <img src={selectedDriver.portfolio.profile_image} alt={selectedDriver.full_name} className="w-full h-full object-cover" />
                           ) : (
                            <User className="w-10 h-10 text-primary-600" />
                           )}
                        </div>
                        <div className="ml-4">
                           <h2 className="font-bold text-2xl text-gray-900">{selectedDriver.full_name}</h2>
                           <div className="flex items-center mt-1">
                               <StarRating rating={selectedDriver.rating || 0} readonly={true} size={18} />
                               <span className="text-md text-gray-500 ml-2">({selectedDriver.total_trips || 0} trips)</span>
                           </div>
                        </div>
                    </div>
                    {/* Modal Body */}
                    <div className="space-y-4">
                       {selectedDriver.portfolio?.bio && (
                          <div>
                              <h4 className="font-semibold text-gray-800 mb-1">About Me</h4>
                              <p className="text-gray-600 text-sm">{selectedDriver.portfolio.bio}</p>
                          </div>
                       )}
                       <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                           <div className="flex items-center text-sm"><Briefcase className="w-4 h-4 mr-2 text-gray-400"/> Experience: <b className="ml-1">{selectedDriver.portfolio?.experience_years ?? 'N/A'} years</b></div>
                           <div className="flex items-center text-sm"><Languages className="w-4 h-4 mr-2 text-gray-400"/> Speaks: <b className="ml-1">{selectedDriver.portfolio?.languages?.join(', ') || 'N/A'}</b></div>
                           <div className="flex items-center text-sm"><Car className="w-4 h-4 mr-2 text-gray-400"/> Vehicle: <b className="ml-1">{selectedDriver.portfolio?.car_model || selectedDriver.car_type}</b></div>
                           <div className="flex items-center text-sm"><Phone className="w-4 h-4 mr-2 text-gray-400"/> Phone: <b className="ml-1">{selectedDriver.phone}</b></div>
                       </div>
                       {selectedDriver.portfolio?.certifications?.length > 0 && (
                          <div className="pt-4 border-t">
                              <h4 className="font-semibold text-gray-800 mb-2">Certifications</h4>
                              <div className="flex flex-wrap gap-2">
                                 {selectedDriver.portfolio.certifications.map(cert => (
                                      <span key={cert} className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">{cert}</span>
                                 ))}
                              </div>
                          </div>
                       )}
                       <div className="mt-6 flex justify-end space-x-3">
                           <button className="btn-secondary" onClick={() => setSelectedDriver(null)}>Close</button>
                           <Link to={`/tours?driver=${selectedDriver.id}`} className="btn-primary">Book a Tour</Link>
                       </div>
                    </div>
                </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchDrivers;