// src/pages/TrackDriver.js

import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowLeft } from 'lucide-react';

// This block fixes the default icon path issue with bundlers like Webpack.
// It's crucial for the default markers to appear correctly.
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const TrackDriver = () => {
  const location = useLocation();
  const { bookingDetails } = location.state || {};
  
  // Center on Irbid, Jordan as a default
  const mapCenter = [32.5569, 35.8492]; 
  const [driverPosition, setDriverPosition] = useState([32.56, 35.855]);

  // Simulate driver movement
  useEffect(() => {
    const interval = setInterval(() => {
      setDriverPosition(prevPos => [
        prevPos[0] + (Math.random() - 0.5) * 0.001,
        prevPos[1] + (Math.random() - 0.5) * 0.001,
      ]);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    // Use h-screen to ensure the container has the full viewport height
    <div className="h-screen flex flex-col">
      <header className="bg-white shadow-sm p-4 z-20 flex-shrink-0">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <Link to={bookingDetails ? "/my-bookings" : "/tours"} className="inline-flex items-center text-gray-600 hover:text-gray-900 font-medium text-sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              {bookingDetails ? "Back to My Bookings" : "Back to Tours"}
            </Link>
            <h1 className="text-2xl font-bold text-gray-900 mt-1">Track Your Driver</h1>
          </div>
          <div className="text-right">
            <p className="font-semibold">{bookingDetails?.driver?.full_name || "Live Driver Location"}</p>
            <p className="text-sm text-gray-600">{bookingDetails ? `On the way to ${bookingDetails.tour.from_location}` : "Irbid, Jordan"}</p>
          </div>
        </div>
      </header>

      {/* THE FIX: Use flex-1 to make this container fill all available vertical space */}
      <main className="flex-1 relative z-10">
        <MapContainer 
            center={mapCenter} 
            zoom={14} 
            // Use Tailwind classes for absolute positioning to fill the parent <main> container
            className="absolute inset-0 h-full w-full"
            scrollWheelZoom={true} // Explicitly enable scroll wheel zoom
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />

          {/* Using default Leaflet icons to ensure they render */}
          <Marker position={mapCenter}>
            <Popup>{bookingDetails?.tour?.from_location || "Pickup Location (Irbid)"}</Popup>
          </Marker>

          <Marker position={driverPosition}>
            <Popup>{bookingDetails?.driver?.full_name || "Driver's Current Location"}</Popup>
          </Marker>
        </MapContainer>
      </main>
    </div>
  );
};

export default TrackDriver;