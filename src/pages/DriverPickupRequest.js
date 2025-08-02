// src/pages/drivers/PickupRequests.js

import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { 
  MapPin, 
  Clock, 
  Users, 
  Car,
  User,
  Phone,
  ClipboardList,
  Info,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search // Import the Search icon
} from 'lucide-react';
import api from '../services/api';

const PickupRequests = () => {
  const [requests, setRequests] = useState([]); // Master list of requests
  const [loading, setLoading] = useState(true);
  
  // State for status tabs
  const [statusFilter, setStatusFilter] = useState('all');

  // ✅ State for new search and filter controls
  const [searchTerm, setSearchTerm] = useState('');
  const [carTypeFilter, setCarTypeFilter] = useState('all');
  const [passengerFilter, setPassengerFilter] = useState(0); // 0 means any number

  useEffect(() => {
    fetchPickupRequests();
  }, []);

  const fetchPickupRequests = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/pickup/');
      const activeRequests = response.data.filter(req => req.status !== 'cancelled' && req.status !== 'completed');
      setRequests(activeRequests);
    } catch (error) {
      console.error('Error fetching pickup requests:', error);
      toast.error(error.response?.data?.detail || "Could not fetch pickup requests.");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  // ... (handleAccept, handleCancel, handleComplete handlers are unchanged)
  const handleAccept = async (requestId) => {
    try {
      await api.patch(`/api/pickup/request/${requestId}/accept`);
      toast.success("Request accepted!");
      setRequests(prevRequests =>
        prevRequests.map(req =>
          req._id === requestId ? { ...req, status: 'accepted' } : req
        )
      );
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to accept request.');
    }
  };

  const handleCancel = async (requestId) => {
    if (!window.confirm("Are you sure you want to cancel this accepted ride?")) return;
    try {
      await api.patch(`/api/pickup/request/${requestId}/cancel`);
      toast.success("Ride cancelled.");
      setRequests(prevRequests => prevRequests.filter(req => req._id !== requestId));
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to cancel ride.');
    }
  };

  const handleComplete = async (requestId) => {
    try {
      await api.patch(`/api/pickup/request/${requestId}/complete`);
      toast.success("Ride completed successfully!");
      setRequests(prevRequests => prevRequests.filter(req => req._id !== requestId));
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to complete ride.');
    }
  };

  // Helper functions to display status correctly
  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 mr-1.5" />;
      case 'pending': return <Clock className="w-4 h-4 mr-1.5" />;
      case 'accepted': return <User className="w-4 h-4 mr-1.5" />;
      default: return <AlertCircle className="w-4 h-4 mr-1.5" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // ✅ Combined filtering logic
  const displayRequests = requests
    // 1. Filter by status tab
    .filter(req => statusFilter === 'all' || req.status === statusFilter)
    // 2. Filter by search term (location, destination, user name)
    .filter(req => {
      const lowerSearchTerm = searchTerm.toLowerCase();
      if (!lowerSearchTerm) return true;
      return (
        req.pickup_location.toLowerCase().includes(lowerSearchTerm) ||
        req.destination.toLowerCase().includes(lowerSearchTerm) ||
        (req.user && req.user.full_name.toLowerCase().includes(lowerSearchTerm))
      );
    })
    // 3. Filter by car type
    .filter(req => carTypeFilter === 'all' || req.preferred_car_type === carTypeFilter)
    // 4. Filter by number of passengers (show rides with at least the selected number)
    .filter(req => passengerFilter <= 0 || req.number_of_people >= passengerFilter);


  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  // For car type dropdown
  const carTypes = ['Sedan', 'SUV', 'Modern Car', 'Luxury Car', 'Van', 'Pickup Truck'];

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Ride Opportunities</h1>
          <p className="text-gray-600 mt-2">Manage pending and accepted rides.</p>
        </div>
        
        {/* ✅ Search and Filter Controls */}
        <div className="bg-white rounded-lg shadow p-4 mb-6 space-y-4 md:space-y-0 md:flex md:items-center md:space-x-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by location, destination, or name..."
              className="input-field pl-10 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex space-x-4">
            <select
              className="input-field"
              value={carTypeFilter}
              onChange={(e) => setCarTypeFilter(e.target.value)}
            >
              <option value="all">All Car Types</option>
              {carTypes.map(type => <option key={type} value={type}>{type}</option>)}
            </select>
            <input
              type="number"
              placeholder="Passengers"
              min="1"
              className="input-field"
              onChange={(e) => setPassengerFilter(parseInt(e.target.value, 10) || 0)}
            />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex space-x-2 sm:space-x-4">
            {['all', 'pending', 'accepted'].map((status) => (
              <button 
                key={status} 
                onClick={() => setStatusFilter(status)} 
                className={`px-3 sm:px-4 py-2 rounded-lg font-medium text-sm capitalize transition-colors ${statusFilter === status ? 'bg-primary-100 text-primary-700' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* ✅ Use the new 'displayRequests' variable for mapping */}
        {displayRequests.length > 0 ? (
          <div className="space-y-4">
            {displayRequests.map((request) => (
              <div key={request._id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="p-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4">
                    <div className="flex items-center mb-3 sm:mb-0">
                      <div className={`p-2 rounded-lg ${getStatusColor(request.status)}`}>
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div className="ml-4">
                        <h3 className="font-semibold text-gray-900">{request.pickup_location} → {request.destination}</h3>
                        <p className="text-sm text-gray-600"><span className="font-medium">Requested for:</span> {formatDate(request.pickup_time)}</p>
                      </div>
                    </div>
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(request.status)}`}>
                      {getStatusIcon(request.status)}
                      <span className="capitalize">{request.status}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-700 mb-4 border-t border-b py-4">
                      <div className="flex items-center"><Users className="w-4 h-4 mr-2 text-gray-400"/> {request.number_of_people} Passenger(s)</div>
                      <div className="flex items-center"><Car className="w-4 h-4 mr-2 text-gray-400"/> Prefers: {request.preferred_car_type || 'Any'}</div>
                      <div className="flex items-center col-span-2"><Info className="w-4 h-4 mr-2 text-gray-400"/> Pool ride: {request.allow_other_passengers ? 'Yes' : 'No'}</div>
                  </div>
                  <div className="pt-4">
                    <h4 className="text-xs uppercase font-bold text-gray-400 mb-2">Requested By</h4>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-gray-600" />
                        </div>
                        <div className="ml-3">
                          <p className="font-medium text-gray-900">{request.user?.full_name || 'Unknown User'}</p>
                          <div className="flex items-center text-sm text-gray-600">
                             <Phone className="w-4 h-4 mr-2 text-gray-400"/>
                             <span>{request.user?.phone || 'No phone number'}</span>
                          </div>
                        </div>
                      </div>
                      
                      {request.status === 'pending' && (
                        <div className="flex space-x-2">
                           <button onClick={() => handleAccept(request._id)} className="btn-primary text-sm">Accept</button>
                        </div>
                      )}
                      {request.status === 'accepted' && (
                        <div className="flex space-x-2">
                           <button onClick={() => handleCancel(request._id)} className="btn-danger text-sm">Cancel</button>
                           <button onClick={() => handleComplete(request._id)} className="btn-success text-sm">Complete Ride</button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center bg-white rounded-lg shadow-lg p-12">
            <ClipboardList className="w-12 h-12 text-gray-300 mx-auto" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">No Active Requests</h3>
            <p className="mt-1 text-sm text-gray-500">No requests match your current filters. Try adjusting your search.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PickupRequests;