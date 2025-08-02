// src/pages/MyPickupRequests.js

import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { MapPin, Clock, Users, Car, Info, Calendar, AlertCircle, CheckCircle, XCircle, Search } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const MyPickupRequests = () => {
  const [requests, setRequests] = useState([]); // Master list of all requests
  const [loading, setLoading] = useState(true);
  const { user, loading: authLoading } = useAuth();

  // State for status tabs
  const [statusFilter, setStatusFilter] = useState('all');

  // ✅ State for new search and filter controls
  const [searchTerm, setSearchTerm] = useState('');
  const [carTypeFilter, setCarTypeFilter] = useState('all');
  
  useEffect(() => {
    if (!authLoading && user) {
      fetchMyRequests();
    }
  }, [authLoading, user]);

  const fetchMyRequests = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/pickup/my-requests');
      setRequests(response.data);
    } catch (error) {
      console.error('Error fetching pickup requests:', error);
      toast.error("Could not fetch your pickup requests.");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRequest = async (requestId) => {
    if (!window.confirm("Are you sure you want to cancel this request?")) {
      return;
    }
    
    try {
      await api.patch(`/api/pickup/my-requests/${requestId}/cancel`);
      toast.success("Request successfully cancelled.");
      
      setRequests(prevRequests =>
        prevRequests.map(req =>
          req._id === requestId ? { ...req, status: 'cancelled' } : req
        )
      );
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to cancel request.");
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 mr-1.5" />;
      case 'cancelled': return <XCircle className="w-4 h-4 mr-1.5" />;
      case 'pending': return <Clock className="w-4 h-4 mr-1.5" />;
      case 'accepted': return <CheckCircle className="w-4 h-4 mr-1.5 text-blue-500"/>
      default: return <AlertCircle className="w-4 h-4 mr-1.5" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };
  
  // ✅ Combined filtering logic
  const displayRequests = requests
    // 1. Filter by status tab
    .filter(req => statusFilter === 'all' || req.status === statusFilter)
    // 2. Filter by search term (location or destination)
    .filter(req => {
        const lowerSearchTerm = searchTerm.toLowerCase();
        if (!lowerSearchTerm) return true;
        return (
            req.pickup_location.toLowerCase().includes(lowerSearchTerm) ||
            req.destination.toLowerCase().includes(lowerSearchTerm)
        );
    })
    // 3. Filter by car type
    .filter(req => carTypeFilter === 'all' || req.preferred_car_type === carTypeFilter);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const carTypes = ['Sedan', 'SUV', 'Modern Car', 'Luxury Car', 'Van', 'Pickup Truck'];

  if (loading || authLoading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Pickup Requests</h1>
          <p className="text-gray-600 mt-2">Track and manage all your requested rides.</p>
        </div>

        {/* ✅ Search and Filter Controls */}
        <div className="bg-white rounded-lg shadow p-4 mb-6 space-y-4 md:space-y-0 md:flex md:items-center md:space-x-4">
            <div className="relative flex-grow">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                    type="text"
                    placeholder="Search by location or destination..."
                    className="input-field pl-10 w-full"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <div className="flex-shrink-0">
                <select
                    className="input-field"
                    value={carTypeFilter}
                    onChange={(e) => setCarTypeFilter(e.target.value)}
                >
                    <option value="all">All Car Types</option>
                    {carTypes.map(type => <option key={type} value={type}>{type}</option>)}
                </select>
            </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex space-x-2 sm:space-x-4 overflow-x-auto pb-2">
            {['all', 'pending', 'accepted', 'completed', 'cancelled'].map((status) => (
              <button key={status} onClick={() => setStatusFilter(status)} className={`flex-shrink-0 px-3 sm:px-4 py-2 rounded-lg font-medium text-sm capitalize transition-colors ${statusFilter === status ? 'bg-primary-100 text-primary-700' : 'text-gray-600 hover:bg-gray-100'}`}>
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* ✅ Use the new 'displayRequests' variable for mapping */}
        {displayRequests.length > 0 ? (
          <div className="space-y-4">
            {displayRequests.map((request) => (
              <div key={request._id} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="p-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4">
                    <div className="flex items-center mb-3 sm:mb-0">
                      <div className="p-2 rounded-lg bg-primary-100">
                        <MapPin className="w-5 h-5 text-primary-600" />
                      </div>
                      <div className="ml-4">
                        <h3 className="font-semibold text-gray-900">{request.pickup_location} → {request.destination}</h3>
                        <p className="text-sm text-gray-600">{formatDate(request.pickup_time)}</p>
                      </div>
                    </div>
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(request.status)}`}>
                      {getStatusIcon(request.status)}
                      <span className="capitalize">{request.status}</span>
                    </div>
                  </div>
                  <div className="border-t border-gray-200 pt-4 space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-gray-700">
                      <div className="flex items-center"><Users className="w-4 h-4 mr-2 text-gray-400"/> {request.number_of_people} Passenger(s)</div>
                      <div className="flex items-center"><Car className="w-4 h-4 mr-2 text-gray-400"/> Prefers: {request.preferred_car_type || 'Any'}</div>
                      <div className="flex items-center"><Info className="w-4 h-4 mr-2 text-gray-400"/> Pool ride: {request.allow_other_passengers ? 'Yes' : 'No'}</div>
                    </div>
                    
                    {request.status === 'pending' && (
                      <div className="flex justify-end pt-4 border-t border-gray-100">
                        <button
                          onClick={() => handleCancelRequest(request._id)}
                          className="btn-danger text-sm flex items-center"
                        >
                          <XCircle className="w-4 h-4 mr-2" />
                          Cancel Request
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center bg-white rounded-lg shadow-lg p-12">
            <Calendar className="w-12 h-12 text-gray-300 mx-auto" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">No Pickup Requests Found</h3>
            <p className="mt-1 text-sm text-gray-500">No requests match your current filters. Try adjusting your search.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyPickupRequests;