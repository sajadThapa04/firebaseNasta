import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  FiMapPin,
  FiNavigation,
  FiTarget,
  FiCheckCircle,
  FiSun,
  FiMoon,
  FiSearch,
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import {
  GoogleMap,
  useLoadScript,
  Marker,
  Autocomplete,
} from "@react-google-maps/api";

const mapContainerStyle = {
  width: "100%",
  height: "300px",
  borderRadius: "12px",
};

// Default fallback center (Kathmandu) in case geolocation fails
const fallbackCenter = {
  lat: 27.7172,
  lng: 85.324,
};

const libraries = ["places"];

const LocationSection = ({ darkMode, register, errors, setValue, watch }) => {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries,
  });

  const [selectedLocation, setSelectedLocation] = useState(null);
  const [mapCenter, setMapCenter] = useState(fallbackCenter);
  const [isSearching, setIsSearching] = useState(false);
  const [mapDarkMode, setMapDarkMode] = useState(darkMode);
  const [searchQuery, setSearchQuery] = useState("");
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState(null);
  const [parsedAddress, setParsedAddress] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "Nepal",
  });
  const searchInputRef = useRef(null);
  const autocompleteRef = useRef(null);
  const mapRef = useRef(null);

  // Get user's current location
  const getUserLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by this browser.");
      return;
    }

    setIsGettingLocation(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        setMapCenter(userLocation);
        setIsGettingLocation(false);

        // Only center the map, don't automatically select the location
        // This allows user to manually choose their restaurant location
      },
      (error) => {
        setIsGettingLocation(false);
        console.error("Error getting location:", error);

        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError("Location access denied. Using default location.");
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationError(
              "Location information unavailable. Using default location."
            );
            break;
          case error.TIMEOUT:
            setLocationError(
              "Location request timed out. Using default location."
            );
            break;
          default:
            setLocationError(
              "An unknown error occurred. Using default location."
            );
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, []);

  // Get user location on component mount (only to center map, not to select location)
  useEffect(() => {
    getUserLocation();
  }, [getUserLocation]);

  // Parse address components from Google Maps results
  const parseAddressComponents = (addressComponents) => {
    const address = {
      street: "",
      city: "",
      state: "",
      zipCode: "",
      country: "Nepal",
    };

    addressComponents.forEach((component) => {
      const types = component.types;

      if (types.includes("street_number")) {
        address.street = component.long_name + " " + address.street;
      }
      if (types.includes("route")) {
        address.street += component.long_name;
      }
      if (types.includes("locality") || types.includes("sublocality_level_1")) {
        address.city = component.long_name;
      }
      if (types.includes("administrative_area_level_1")) {
        address.state = component.long_name;
      }
      if (types.includes("postal_code")) {
        address.zipCode = component.long_name;
      }
      if (types.includes("country")) {
        address.country = component.long_name;
      }
    });

    // Clean up street address
    address.street = address.street.trim();

    return address;
  };

  // Update form fields with parsed address
  const updateAddressFields = (address) => {
    setValue("address.street", address.street);
    setValue("address.city", address.city);
    setValue("address.state", address.state);
    setValue("address.zipCode", address.zipCode);
    setValue("address.country", address.country);
    setParsedAddress(address);
  };

  // Handle place selection from Autocomplete
  const onPlaceChanged = useCallback(() => {
    setIsSearching(true);
    if (autocompleteRef.current) {
      const place = autocompleteRef.current.getPlace();

      if (place && place.geometry && place.geometry.location) {
        const location = place.geometry.location;
        const newLocation = {
          lat: location.lat(),
          lng: location.lng(),
        };

        setSelectedLocation(newLocation);
        setMapCenter(newLocation);

        // Update search query with place name or address
        if (place.name) {
          setSearchQuery(place.name);
        } else if (place.formatted_address) {
          setSearchQuery(place.formatted_address);
        }

        // Update form fields with coordinates
        setValue("coordinates.latitude", newLocation.lat);
        setValue("coordinates.longitude", newLocation.lng);

        // Parse and update address fields
        if (place.address_components) {
          const parsedAddress = parseAddressComponents(
            place.address_components
          );
          updateAddressFields(parsedAddress);
        }
      }
    }
    setTimeout(() => setIsSearching(false), 1000);
  }, [setValue]);

  // Handle manual search with Enter key
  const handleSearchKeyPress = useCallback(
    async (event) => {
      if (event.key === "Enter" && searchQuery.trim()) {
        event.preventDefault(); // Prevent form submission
        setIsSearching(true);
        try {
          const geocoder = new window.google.maps.Geocoder();
          geocoder.geocode({ address: searchQuery }, (results, status) => {
            if (status === "OK" && results[0]) {
              const location = results[0].geometry.location;
              const newLocation = {
                lat: location.lat(),
                lng: location.lng(),
              };

              setSelectedLocation(newLocation);
              setMapCenter(newLocation);
              setValue("coordinates.latitude", newLocation.lat);
              setValue("coordinates.longitude", newLocation.lng);

              // Update search query with formatted address
              setSearchQuery(results[0].formatted_address);

              // Parse and update address fields
              if (results[0].address_components) {
                const parsedAddress = parseAddressComponents(
                  results[0].address_components
                );
                updateAddressFields(parsedAddress);
              }
            } else {
              console.warn("Geocoding failed:", status);
              if (status === "ZERO_RESULTS") {
                alert(
                  "No results found for this location. Please try a different search term."
                );
              } else {
                alert(
                  "Unable to find location. Please try again or click on the map directly."
                );
              }
            }
            setIsSearching(false);
          });
        } catch (error) {
          console.error("Error geocoding address:", error);
          setIsSearching(false);
          alert(
            "Search failed. Please try again or click on the map directly."
          );
        }
      }
    },
    [searchQuery, setValue]
  );

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  // Handle map click to set location
  const onMapClick = useCallback(
    (event) => {
      const newLocation = {
        lat: event.latLng.lat(),
        lng: event.latLng.lng(),
      };

      setSelectedLocation(newLocation);
      setValue("coordinates.latitude", newLocation.lat);
      setValue("coordinates.longitude", newLocation.lng);

      // Reverse geocode to get address for display
      if (window.google) {
        const geocoder = new window.google.maps.Geocoder();
        geocoder.geocode({ location: newLocation }, (results, status) => {
          if (status === "OK" && results[0]) {
            setSearchQuery(results[0].formatted_address);

            // Parse and update address fields
            if (results[0].address_components) {
              const parsedAddress = parseAddressComponents(
                results[0].address_components
              );
              updateAddressFields(parsedAddress);
            }
          }
        });
      }
    },
    [setValue]
  );

  // Handle "Use My Location" button click
  const handleUseMyLocation = () => {
    getUserLocation();
  };

  // Handle map theme toggle
  const handleMapThemeToggle = () => {
    setMapDarkMode(!mapDarkMode);
  };

  const onLoad = useCallback((map) => {
    mapRef.current = map;
  }, []);

  const onAutocompleteLoad = useCallback((autocomplete) => {
    autocompleteRef.current = autocomplete;
  }, []);

  // Map style configurations
  const mapStyles = {
    light: [],
    dark: [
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
        stylers: [{ visibility: "off" }],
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
    ],
  };

  // Create custom pointed marker icon
  const createPointedMarkerIcon = () => {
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
          
          <!-- Inner circle -->
          <circle cx="20" cy="18" r="8" fill="white"/>
          <circle cx="20" cy="18" r="6" fill="#EF4444"/>
          
          <!-- Point tip -->
          <circle cx="20" cy="44" r="2" fill="#DC2626"/>
        </svg>
      `)}`,
      scaledSize: new window.google.maps.Size(40, 50),
      anchor: new window.google.maps.Point(20, 50),
    };
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut",
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.4,
        ease: "easeOut",
      },
    },
  };

  const mapVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.6,
        ease: "easeOut",
      },
    },
  };

  if (loadError) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`p-6 rounded-xl border-l-4 ${
          darkMode
            ? "bg-red-900/20 text-red-300 border-red-500"
            : "bg-red-50 text-red-700 border-red-400"
        }`}>
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
            <FiMapPin className="text-white w-5 h-5" />
          </div>
          <div>
            <p className="font-semibold">Error loading maps</p>
            <p className="text-sm opacity-80">
              Please check your Google Maps API key and ensure the following
              APIs are enabled:
            </p>
            <ul className="text-sm opacity-80 mt-2 list-disc list-inside">
              <li>Maps JavaScript API</li>
              <li>Places API</li>
              <li>Geocoding API</li>
            </ul>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.section
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="relative">
      {/* Section Header with Gradient */}
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-3">
          <div
            className={`w-12 h-12 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center shadow-lg`}>
            <FiMapPin className="text-white w-6 h-6" />
          </div>
          <div>
            <h2
              className={`text-2xl font-bold ${
                darkMode ? "text-white" : "text-gray-900"
              }`}>
              Restaurant Location
            </h2>
            <p
              className={`text-sm ${
                darkMode ? "text-gray-400" : "text-gray-600"
              }`}>
              Set your restaurant location on the map - Address fields will be
              auto-filled
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-8">
        {/* Address Search with Enhanced Design */}
        <motion.div variants={itemVariants} className="relative">
          <div className="flex items-center justify-between mb-3">
            <label
              className={`block text-sm font-semibold ${
                darkMode ? "text-gray-300" : "text-gray-700"
              }`}>
              Search Location *
            </label>

            {/* Use My Location Button */}
            <motion.button
              type="button"
              onClick={handleUseMyLocation}
              disabled={isGettingLocation}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                darkMode
                  ? "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-800/50"
                  : "bg-blue-500 text-white hover:bg-blue-600 disabled:bg-blue-400"
              }`}
              whileHover={{ scale: isGettingLocation ? 1 : 1.05 }}
              whileTap={{ scale: isGettingLocation ? 1 : 0.95 }}>
              <FiNavigation className="w-4 h-4" />
              <span>
                {isGettingLocation ? "Getting Location..." : "Use My Location"}
              </span>
            </motion.button>
          </div>

          <div className="relative group">
            <div
              className={`absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl blur opacity-0 group-focus-within:opacity-20 transition-opacity duration-300`}></div>
            <div className="relative">
              <FiSearch
                className={`absolute left-4 top-1/2 transform -translate-y-1/2 transition-colors ${
                  darkMode ? "text-gray-400" : "text-gray-500"
                } ${isSearching ? "text-orange-500" : ""}`}
              />
              {isLoaded ? (
                <Autocomplete
                  onLoad={onAutocompleteLoad}
                  onPlaceChanged={onPlaceChanged}
                  options={{
                    types: ["establishment", "geocode"],
                    componentRestrictions: { country: "np" },
                  }}>
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    onKeyPress={handleSearchKeyPress}
                    className={`w-full pl-12 pr-4 py-4 rounded-xl border-2 transition-all duration-300 ${
                      darkMode
                        ? "bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                        : "bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                    } ${isSearching ? "border-orange-500" : ""}`}
                    placeholder="Search for your restaurant location..."
                  />
                </Autocomplete>
              ) : (
                <input
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  onKeyPress={handleSearchKeyPress}
                  className={`w-full pl-12 pr-4 py-4 rounded-xl border-2 transition-all duration-300 ${
                    darkMode
                      ? "bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                      : "bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                  } ${isSearching ? "border-orange-500" : ""}`}
                  placeholder="Search for your restaurant location..."
                  disabled
                />
              )}
            </div>
          </div>

          {/* Location Status Messages */}
          <div className="mt-2 space-y-1">
            <p
              className={`text-sm flex items-center space-x-2 ${
                darkMode ? "text-gray-400" : "text-gray-500"
              }`}>
              <FiNavigation className="w-4 h-4" />
              <span>
                Search for your location or click directly on the map - Address
                fields will be auto-filled
              </span>
            </p>

            {isGettingLocation && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm text-blue-500 flex items-center space-x-2">
                <span>📍 Getting your current location...</span>
              </motion.p>
            )}

            {locationError && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm text-amber-500 flex items-center space-x-2">
                <span>⚠️ {locationError}</span>
              </motion.p>
            )}
          </div>
        </motion.div>

        {/* Interactive Map with Enhanced Styling */}
        <motion.div variants={mapVariants} className="group">
          <div className="flex items-center justify-between mb-3">
            <label
              className={`block text-sm font-semibold ${
                darkMode ? "text-gray-300" : "text-gray-700"
              }`}>
              Select Location on Map *
            </label>

            <div className="flex items-center space-x-4">
              {selectedLocation && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center space-x-2 text-green-500 text-sm">
                  <FiCheckCircle className="w-4 h-4" />
                  <span>Location selected</span>
                </motion.div>
              )}

              {/* Map Theme Toggle */}
              <motion.button
                type="button"
                onClick={handleMapThemeToggle}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  darkMode
                    ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}>
                {mapDarkMode ? (
                  <>
                    <FiSun className="w-4 h-4" />
                    <span>Light Map</span>
                  </>
                ) : (
                  <>
                    <FiMoon className="w-4 h-4" />
                    <span>Dark Map</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>

          {!isLoaded ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`w-full h-48 rounded-xl flex flex-col items-center justify-center space-y-3 ${
                darkMode ? "bg-gray-800" : "bg-gray-100"
              }`}>
              <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center">
                <FiMapPin className="text-white w-6 h-6" />
              </div>
              <p className={darkMode ? "text-gray-400" : "text-gray-500"}>
                Loading map...
              </p>
            </motion.div>
          ) : (
            <div className="relative group/map">
              <div
                className={`absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl blur opacity-0 group-hover/map:opacity-20 transition-opacity duration-300`}></div>
              <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={mapCenter}
                zoom={15}
                onClick={onMapClick}
                onLoad={onLoad}
                options={{
                  styles: mapDarkMode ? mapStyles.dark : mapStyles.light,
                  disableDefaultUI: false,
                  zoomControl: true,
                  mapTypeControl: false,
                  scaleControl: true,
                  streetViewControl: false,
                  rotateControl: false,
                  fullscreenControl: true,
                }}>
                {selectedLocation && (
                  <Marker
                    position={selectedLocation}
                    animation={window.google.maps.Animation.DROP}
                    icon={createPointedMarkerIcon()}
                  />
                )}
              </GoogleMap>
              <div
                className={`absolute bottom-4 left-4 px-3 py-2 rounded-lg text-sm font-medium ${
                  darkMode ? "bg-gray-800 text-white" : "bg-white text-gray-700"
                } shadow-lg`}>
                <FiTarget className="inline w-4 h-4 mr-2" />
                Click to set location
              </div>
            </div>
          )}
        </motion.div>

        {/* Hidden coordinates fields */}
        <div className="hidden">
          <input
            type="hidden"
            {...register("coordinates.latitude", {
              required: "Please select a location on the map",
            })}
          />
          <input
            type="hidden"
            {...register("coordinates.longitude", {
              required: "Please select a location on the map",
            })}
          />
        </div>

        {/* Selected Coordinates Display */}
        <AnimatePresence>
          {selectedLocation && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`p-6 rounded-xl border-2 ${
                darkMode
                  ? "bg-gradient-to-r from-gray-800 to-gray-900 border-orange-500/30"
                  : "bg-gradient-to-r from-orange-50 to-red-50 border-orange-200"
              }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                    <FiCheckCircle className="text-white w-6 h-6" />
                  </div>
                  <div>
                    <p
                      className={`font-bold text-lg ${
                        darkMode ? "text-white" : "text-gray-900"
                      }`}>
                      Location Confirmed!
                    </p>
                    <p
                      className={`text-sm ${
                        darkMode ? "text-gray-400" : "text-gray-600"
                      }`}>
                      Your restaurant location has been set and address fields
                      auto-filled
                    </p>
                    <p
                      className={`text-xs font-mono mt-1 ${
                        darkMode ? "text-orange-400" : "text-orange-600"
                      }`}>
                      Lat: {selectedLocation.lat.toFixed(6)}, Lng:{" "}
                      {selectedLocation.lng.toFixed(6)}
                    </p>
                    {searchQuery && (
                      <p
                        className={`text-sm mt-2 ${
                          darkMode ? "text-gray-300" : "text-gray-700"
                        }`}>
                        📍 {searchQuery}
                      </p>
                    )}
                    {/* Display parsed address details */}
                    {(parsedAddress.street || parsedAddress.city) && (
                      <div className="mt-3 p-3 rounded-lg bg-black/10">
                        <p className="text-xs font-semibold mb-1">
                          Auto-filled Address:
                        </p>
                        <p className="text-xs">
                          {parsedAddress.street &&
                            `Street: ${parsedAddress.street}`}
                          {parsedAddress.city &&
                            `, City: ${parsedAddress.city}`}
                          {parsedAddress.state &&
                            `, State: ${parsedAddress.state}`}
                          {parsedAddress.zipCode &&
                            `, ZIP: ${parsedAddress.zipCode}`}
                          {`, Country: ${parsedAddress.country}`}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-full text-white text-sm font-medium shadow-lg">
                  Ready to Continue
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Validation Error */}
        {(errors.coordinates?.latitude || errors.coordinates?.longitude) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`p-4 rounded-xl border-l-4 ${
              darkMode
                ? "bg-red-900/20 text-red-300 border-red-500"
                : "bg-red-50 text-red-700 border-red-400"
            }`}>
            <div className="flex items-center space-x-3">
              <FiTarget className="w-5 h-5" />
              <div>
                <p className="font-semibold">Location Required</p>
                <p className="text-sm opacity-80">
                  Please select your restaurant location on the map
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.section>
  );
};

export default LocationSection;
