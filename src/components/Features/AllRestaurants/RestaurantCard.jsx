// components/RestaurantCard.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiMapPin,
  FiStar,
  FiHeart,
  FiShare2,
  FiNavigation,
  FiAward,
  FiDollarSign,
} from "react-icons/fi";
import ImageSlideshow from "./ImageSlideshow";

const RestaurantCard = ({
  restaurant,
  darkMode,
  isFavorite,
  onToggleFavorite,
}) => {
  const navigate = useNavigate();

  const getPriceRangeIcons = (priceRange) => {
    switch (priceRange) {
      case "Budget":
        return (
          <div className="flex items-center space-x-1">
            <span className="text-xs text-green-600 dark:text-green-400">
              Budget
            </span>
          </div>
        );
      case "Moderate":
        return (
          <div className="flex items-center space-x-1">
            <span className="text-xs text-blue-600 dark:text-blue-400">
              Moderate
            </span>
          </div>
        );
      case "Expensive":
        return (
          <div className="flex items-center space-x-1">
            <span className="text-xs text-purple-600 dark:text-purple-400">
              Premium
            </span>
          </div>
        );
      default:
        return (
          <div className="flex items-center space-x-1">
            <span className="text-xs text-gray-600 dark:text-gray-400">
              Price
            </span>
          </div>
        );
    }
  };

  const getCuisineTags = (cuisineType) => {
    if (!cuisineType) return [];

    // If cuisineType is an array, use it directly
    if (Array.isArray(cuisineType)) {
      return cuisineType
        .slice(0, 3)
        .map((cuisine) => cuisine.replace(/[()]/g, "").trim())
        .filter(Boolean);
    }

    // If cuisineType is a string (fallback for old data)
    if (typeof cuisineType === "string") {
      return cuisineType
        .split(" ")
        .filter((cuisine) => cuisine.length > 2)
        .slice(0, 3)
        .map((cuisine) => cuisine.replace(/[()]/g, "").trim())
        .filter(Boolean);
    }

    return [];
  };

  // Format location display with city and state
  const getLocationDisplay = () => {
    const { address } = restaurant;
    if (!address) return "Nepal";

    const city = address.city || "";
    const state = address.state || "";
    const zipCode = address.zipCode || "";

    console.log("ZipCode", zipCode);
    if (city && state && zipCode) {
      return `${city}, ${state}, ${zipCode}`;
    } else if (city) {
      return city;
    } else if (state) {
      return state;
    } else if (zipCode) {
      return zipCode;
    } else {
      return "Nepal";
    }
  };

  // Handle View Restaurant button click
  const handleViewRestaurant = () => {
    navigate(`/restaurant/${restaurant.id}`);
  };

  // Handle Directions button click using coordinates
  const handleDirections = (e) => {
    e.stopPropagation();

    const { coordinates } = restaurant;

    // Check if coordinates exist and are valid
    if (
      !coordinates ||
      typeof coordinates.latitude === "undefined" ||
      typeof coordinates.longitude === "undefined" ||
      coordinates.latitude === null ||
      coordinates.longitude === null
    ) {
      // Fallback to address-based navigation if coordinates are not available
      const { address } = restaurant;
      if (!address) {
        alert("Location information not available for this restaurant");
        return;
      }

      // Construct address string for Google Maps
      const addressParts = [
        address.street,
        address.city,
        address.state,
        address.zipCode,
        address.country || "Nepal",
      ].filter((part) => part && part.trim() !== "");

      const fullAddress = addressParts.join(", ");

      if (fullAddress) {
        const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          fullAddress
        )}`;
        window.open(mapsUrl, "_blank");
      } else {
        alert("Location information not available for this restaurant");
      }
      return;
    }

    // Use coordinates for precise navigation
    const { latitude, longitude } = coordinates;

    // Open Google Maps with coordinates for precise location
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
    window.open(mapsUrl, "_blank");
  };

  // Handle Favorite button click
  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    onToggleFavorite(restaurant.id);
  };

  const hoverScale = { scale: 1.02, transition: { duration: 0.2 } };
  const tapScale = { scale: 0.98 };

  return (
    <motion.div
      className={`rounded-xl shadow-lg overflow-hidden transition-all duration-300 ${
        darkMode ? "bg-gray-800 hover:bg-gray-750" : "bg-white hover:bg-gray-50"
      } border ${darkMode ? "border-gray-700" : "border-gray-200"}`}
      whileHover={hoverScale}
      whileTap={tapScale}>
      {/* Restaurant Image Slideshow */}
      <div className="relative">
        <ImageSlideshow
          images={restaurant.images}
          restaurantName={restaurant.name}
          darkMode={darkMode}
        />

        {/* Favorite Button */}
        <motion.button
          onClick={handleFavoriteClick}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-sm transition-colors ${
            isFavorite
              ? "bg-red-500 text-white"
              : darkMode
              ? "bg-gray-800/80 text-gray-300 hover:bg-gray-700/80"
              : "bg-white/80 text-gray-600 hover:bg-white"
          }`}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}>
          <FiHeart className={`w-4 h-4 ${isFavorite ? "fill-current" : ""}`} />
        </motion.button>

        {/* Verified Badge */}
        {restaurant.isVerified && (
          <div className="absolute top-3 left-3 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
            <FiAward className="w-3 h-3" />
            <span>Verified</span>
          </div>
        )}
      </div>

      {/* Restaurant Info */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-2">
          <h3
            className={`text-xl font-bold ${
              darkMode ? "text-white" : "text-gray-900"
            }`}>
            {restaurant.name}
          </h3>
          <div className="flex items-center space-x-1 bg-orange-500 text-white px-2 py-1 rounded-full text-sm">
            <FiStar className="w-3 h-3 fill-current" />
            <span>{restaurant.averageRating || "0.0"}</span>
            <span className="text-xs">({restaurant.totalReviews || 0})</span>
          </div>
        </div>

        <p
          className={`text-sm mb-3 line-clamp-2 ${
            darkMode ? "text-gray-300" : "text-gray-600"
          }`}>
          {restaurant.description}
        </p>

        {/* Cuisine Tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          {getCuisineTags(restaurant.cuisineType).map((cuisine, index) => (
            <span
              key={index}
              className={`px-2 py-1 rounded-full text-xs ${
                darkMode
                  ? "bg-gray-700 text-gray-300"
                  : "bg-gray-100 text-gray-600"
              }`}>
              {cuisine}
            </span>
          ))}
        </div>

        {/* Features */}
        <div className="flex items-center space-x-4 mb-4 text-sm">
          <div className="flex items-center space-x-1">
            <FiDollarSign
              className={`w-4 h-4 ${
                darkMode ? "text-gray-400" : "text-gray-500"
              }`}
            />
            {getPriceRangeIcons(restaurant.priceRange)}
          </div>
          <div className="flex items-center space-x-1">
            <FiMapPin
              className={`w-4 h-4 ${
                darkMode ? "text-gray-400" : "text-gray-500"
              }`}
            />
            <span className={darkMode ? "text-gray-300" : "text-gray-600"}>
              {getLocationDisplay()}
            </span>
            {/* Show coordinates indicator if available */}
            {/* {restaurant.coordinates &&
              restaurant.coordinates.latitude &&
              restaurant.coordinates.longitude && (
                <span
                  className={`text-xs ${
                    darkMode ? "text-green-400" : "text-green-600"
                  } ml-1`}
                  title="Precise location available">
                  📍
                </span>
              )} */}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <motion.button
            onClick={handleViewRestaurant}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
              darkMode
                ? "bg-orange-500 hover:bg-orange-600 text-white"
                : "bg-orange-500 hover:bg-orange-600 text-white"
            }`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}>
            View Restaurant
          </motion.button>

          <motion.button
            onClick={handleDirections}
            className={`p-2 rounded-lg transition-colors ${
              darkMode
                ? "bg-gray-700 hover:bg-gray-600 text-gray-300"
                : "bg-gray-100 hover:bg-gray-200 text-gray-600"
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title={
              restaurant.coordinates &&
              restaurant.coordinates.latitude &&
              restaurant.coordinates.longitude
                ? "Get precise directions using coordinates"
                : "Get directions using address"
            }>
            <FiNavigation className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default RestaurantCard;
