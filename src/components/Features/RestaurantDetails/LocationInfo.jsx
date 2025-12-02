import React, { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { FiMapPin, FiNavigation, FiExternalLink } from "react-icons/fi";
import { GoogleMap, useLoadScript, Marker } from "@react-google-maps/api";

const mapContainerStyle = {
  width: "100%",
  height: "300px",
  borderRadius: "12px",
};

const libraries = ["places"];

// Dark mode map styles
const darkMapStyles = [
  {
    elementType: "geometry",
    stylers: [{ color: "#1f2937" }],
  },
  {
    elementType: "labels.text.stroke",
    stylers: [{ color: "#1f2937" }],
  },
  {
    elementType: "labels.text.fill",
    stylers: [{ color: "#9ca3af" }],
  },
  {
    featureType: "administrative",
    elementType: "geometry",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "poi",
    stylers: [{ visibility: "simplified" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#374151" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#9ca3af" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#1e3a8a" }],
  },
];

const lightMapStyles = [];

function LocationInfo({ restaurant, darkMode }) {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries,
  });

  const [map, setMap] = useState(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);

  // Safely get coordinates from restaurant data
  const getCoordinates = () => {
    if (
      restaurant?.coordinates?.latitude &&
      restaurant?.coordinates?.longitude
    ) {
      return {
        lat: restaurant.coordinates.latitude,
        lng: restaurant.coordinates.longitude,
      };
    }

    return null;
  };

  const coordinates = getCoordinates();

  // Default to Kathmandu if no coordinates
  const defaultCenter = {
    lat: 27.7172,
    lng: 85.324,
  };

  const mapCenter = coordinates || defaultCenter;

  // Safely check if coordinates exist
  const hasCoordinates =
    coordinates &&
    typeof coordinates.lat === "number" &&
    typeof coordinates.lng === "number";

  // Create custom restaurant marker icon
  const createRestaurantMarkerIcon = () => {
    if (!window.google) return null;

    return {
      url: `data:image/svg+xml;base64,${btoa(`
        <svg width="40" height="50" viewBox="0 0 40 50" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Shadow -->
          <ellipse cx="20" cy="45" rx="8" ry="2" fill="black" opacity="0.2"/>
          
          <!-- Main pin body -->
          <path d="M20 0C30 0 38 8 38 18C38 28 20 50 20 50C20 50 2 28 2 18C2 8 10 0 20 0Z" fill="#EF4444"/>
          
          <!-- Pin highlight -->
          <path d="M20 2C29.3888 2 37 9.61116 37 19C37 27.5 20 47.5 20 47.5C20 47.5 3 27.5 3 19C3 9.61116 10.6112 2 20 2Z" fill="#DC2626"/>
          
          <!-- Restaurant icon -->
          <circle cx="20" cy="18" r="8" fill="white"/>
          <path d="M16 15H18V21H16V15ZM22 15H24V21H22V15ZM15 22H25V24H15V22Z" fill="#DC2626"/>
          
          <!-- Point tip -->
          <circle cx="20" cy="44" r="2" fill="#DC2626"/>
        </svg>
      `)}`,
      scaledSize: new window.google.maps.Size(40, 50),
      anchor: new window.google.maps.Point(20, 50),
    };
  };

  // Handle map load
  const onMapLoad = useCallback((map) => {
    setMap(map);
    setIsMapLoaded(true);
  }, []);

  // Open in Google Maps
  const handleOpenInGoogleMaps = () => {
    if (!hasCoordinates) {
      alert("Location coordinates not available");
      return;
    }

    const { lat, lng } = coordinates;
    const mapsUrl = `https://www.google.com/maps?q=${lat},${lng}&ll=${lat},${lng}&z=15`;
    window.open(mapsUrl, "_blank");
  };

  // Get directions
  const handleGetDirections = () => {
    if (!hasCoordinates) {
      alert("Location coordinates not available");
      return;
    }

    const { lat, lng } = coordinates;
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    window.open(mapsUrl, "_blank");
  };

  // Format address for display using the address field
  const formatAddress = () => {
    const { address } = restaurant || {};
    if (!address) return "Address not available";

    const parts = [];
    if (address.street) parts.push(address.street);
    if (address.city) parts.push(address.city);
    if (address.state) parts.push(address.state);
    if (address.zipCode) parts.push(address.zipCode);
    if (address.country) parts.push(address.country);

    return parts.join(", ") || "Address not specified";
  };

  if (loadError) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.4 }}
        className={`rounded-2xl shadow-lg p-6 ${
          darkMode ? "bg-gray-800" : "bg-white"
        }`}>
        <div className="flex items-center space-x-2 mb-4">
          <FiMapPin
            className={`w-5 h-5 ${darkMode ? "text-red-400" : "text-red-500"}`}
          />
          <h3
            className={`text-xl font-semibold ${
              darkMode ? "text-white" : "text-gray-900"
            }`}>
            Location
          </h3>
        </div>
        <div
          className={`p-4 rounded-lg ${
            darkMode ? "bg-red-900/20 text-red-300" : "bg-red-50 text-red-700"
          }`}>
          <p className="font-medium">Map unavailable</p>
          <p className="text-sm mt-1">
            Unable to load Google Maps. Showing address information only.
          </p>
        </div>
        <div
          className={`mt-4 space-y-2 ${
            darkMode ? "text-gray-300" : "text-gray-600"
          }`}>
          <p className="font-semibold">Address:</p>
          <p>{formatAddress()}</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.4 }}
      className={`rounded-2xl shadow-lg overflow-hidden ${
        darkMode ? "bg-gray-800" : "bg-white"
      }`}>
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <FiMapPin
              className={`w-5 h-5 ${
                darkMode ? "text-red-400" : "text-red-500"
              }`}
            />
            <h3
              className={`text-xl font-semibold ${
                darkMode ? "text-white" : "text-gray-900"
              }`}>
              Location
            </h3>
          </div>
        </div>

        {/* Address */}
        <div
          className={`mb-4 p-4 rounded-lg ${
            darkMode ? "bg-gray-750" : "bg-gray-50"
          }`}>
          <p
            className={`font-semibold mb-2 ${
              darkMode ? "text-gray-300" : "text-gray-700"
            }`}>
            📍 Address
          </p>
          <p className={darkMode ? "text-gray-300" : "text-gray-600"}>
            {formatAddress()}
          </p>
        </div>
      </div>

      {/* Map Container */}
      <div className="px-6 pb-6">
        {!isLoaded ? (
          <div
            className={`w-full h-64 rounded-xl flex flex-col items-center justify-center space-y-3 ${
              darkMode ? "bg-gray-700" : "bg-gray-100"
            }`}>
            <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center">
              <FiMapPin className="text-white w-6 h-6" />
            </div>
            <p className={darkMode ? "text-gray-400" : "text-gray-500"}>
              Loading map...
            </p>
          </div>
        ) : (
          <div className="relative group">
            {/* Gradient border effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl blur opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>

            {/* Google Map */}
            <GoogleMap
              mapContainerStyle={mapContainerStyle}
              center={mapCenter}
              zoom={hasCoordinates ? 15 : 12}
              onLoad={onMapLoad}
              options={{
                styles: darkMode ? darkMapStyles : lightMapStyles,
                disableDefaultUI: false,
                zoomControl: true,
                mapTypeControl: false,
                scaleControl: true,
                streetViewControl: false,
                rotateControl: false,
                fullscreenControl: true,
              }}>
              {hasCoordinates && (
                <Marker
                  position={coordinates}
                  animation={
                    isMapLoaded && window.google?.maps?.Animation
                      ? window.google.maps.Animation.DROP
                      : null
                  }
                  icon={FiMapPin}
                  title={restaurant?.name || "Restaurant Location"}
                />
              )}
            </GoogleMap>

            {/* Map overlay info */}
            <div
              className={`absolute bottom-4 left-4 px-3 py-2 rounded-lg text-sm font-medium ${
                darkMode ? "bg-gray-800 text-white" : "bg-white text-gray-700"
              } shadow-lg`}>
              <FiMapPin className="inline w-4 h-4 mr-2" />
              {hasCoordinates
                ? restaurant?.name || "Restaurant Location"
                : "Approximate Location"}
            </div>
          </div>
        )}

        {/* Coordinates & Additional Info */}
        <div className="mt-4 space-y-3">
          {/* {hasCoordinates && (
            <div
              className={`p-3 rounded-lg ${
                darkMode ? "bg-gray-750" : "bg-gray-50"
              }`}>
              <p
                className={`text-sm font-medium mb-1 ${
                  darkMode ? "text-gray-300" : "text-gray-700"
                }`}>
                Precise Location:
              </p>
              <p
                className={`text-xs font-mono ${
                  darkMode ? "text-gray-400" : "text-gray-600"
                }`}>
                {formatCoordinates()}
              </p>
            </div>
          )} */}

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleGetDirections}
              disabled={!hasCoordinates}
              className={`flex-1 min-w-[120px] px-3 py-2 rounded-lg text-sm font-medium text-center transition-colors ${
                hasCoordinates
                  ? darkMode
                    ? "bg-orange-500 text-white hover:bg-orange-600"
                    : "bg-orange-500 text-white hover:bg-orange-600"
                  : darkMode
                  ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}>
              Get Directions
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleOpenInGoogleMaps}
              disabled={!hasCoordinates}
              className={`flex-1 min-w-[120px] px-3 py-2 rounded-lg text-sm font-medium text-center transition-colors ${
                hasCoordinates
                  ? darkMode
                    ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  : darkMode
                  ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}>
              Open in Maps
            </motion.button>
          </div>

          {/* Help Text */}
          <p
            className={`text-xs text-center ${
              darkMode ? "text-gray-500" : "text-gray-400"
            }`}>
            {hasCoordinates
              ? "Click 'Get Directions' for turn-by-turn navigation"
              : "Location coordinates not available for navigation"}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export default LocationInfo;
