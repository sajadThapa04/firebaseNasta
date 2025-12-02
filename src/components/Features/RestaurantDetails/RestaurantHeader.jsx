import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  FiStar,
  FiDollarSign,
  FiHeart,
  FiNavigation,
  FiAward,
  FiChevronDown,
  FiChevronUp,
} from "react-icons/fi";

function RestaurantHeader({ restaurant, darkMode, isFavorite, setIsFavorite }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const MAX_DESCRIPTION_LENGTH = 150;

  const handleDirections = () => {
    if (!restaurant?.coordinates) {
      alert("Location coordinates not available");
      return;
    }

    const { latitude, longitude } = restaurant.coordinates;
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
    window.open(mapsUrl, "_blank");
  };

  const shouldTruncate =
    restaurant.description?.length > MAX_DESCRIPTION_LENGTH;
  const displayDescription =
    shouldTruncate && !isExpanded
      ? `${restaurant.description.substring(0, MAX_DESCRIPTION_LENGTH)}...`
      : restaurant.description;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className={`rounded-2xl shadow-lg p-6 lg:p-8 mb-8 ${
        darkMode ? "bg-gray-800" : "bg-white"
      }`}>
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
        <div className="flex-1">
          {/* Header with title and verification badge */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div className="flex items-center flex-wrap gap-3">
              <h1
                className={`text-3xl lg:text-4xl font-bold leading-tight ${
                  darkMode ? "text-white" : "text-gray-900"
                }`}>
                {restaurant.name}
              </h1>
              {restaurant.isVerified && (
                <div className="flex items-center space-x-1 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                  <FiAward className="w-4 h-4" />
                  <span>Verified</span>
                </div>
              )}
            </div>

            {/* Action Buttons - Mobile */}
            <div className="flex sm:hidden space-x-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsFavorite(!isFavorite)}
                className={`p-3 rounded-xl transition-colors ${
                  isFavorite
                    ? "bg-red-500 text-white"
                    : darkMode
                    ? "bg-gray-700 hover:bg-gray-600 text-gray-300"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-600"
                }`}>
                <FiHeart
                  className={`w-5 h-5 ${isFavorite ? "fill-current" : ""}`}
                />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleDirections}
                className={`p-3 rounded-xl transition-colors ${
                  darkMode
                    ? "bg-orange-500 hover:bg-orange-600 text-white"
                    : "bg-orange-500 hover:bg-orange-600 text-white"
                }`}>
                <FiNavigation className="w-5 h-5" />
              </motion.button>
            </div>
          </div>

          {/* Description with expand/collapse */}
          <div className="mb-6">
            <p
              className={`text-lg leading-relaxed ${
                darkMode ? "text-gray-300" : "text-gray-600"
              }`}>
              {displayDescription}
            </p>
            {shouldTruncate && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className={`mt-2 flex items-center space-x-1 text-sm font-medium transition-colors ${
                  darkMode
                    ? "text-orange-400 hover:text-orange-300"
                    : "text-orange-500 hover:text-orange-600"
                }`}>
                <span>{isExpanded ? "Show less" : "Read more"}</span>
                {isExpanded ? (
                  <FiChevronUp className="w-4 h-4" />
                ) : (
                  <FiChevronDown className="w-4 h-4" />
                )}
              </button>
            )}
          </div>

          {/* Restaurant Stats */}
          <div className="flex flex-wrap items-center gap-4 lg:gap-6">
            {/* Rating */}
            <div className="flex items-center space-x-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-full shadow-md">
              <div className="flex items-center space-x-1">
                <FiStar className="w-4 h-4 fill-current" />
                <span className="font-bold text-white">
                  {restaurant.averageRating || "0.0"}
                </span>
              </div>
              <span className="text-orange-100 text-sm font-medium">
                ({restaurant.totalReviews || 0} reviews)
              </span>
            </div>

            {/* Price Range */}
            <div
              className={`flex items-center space-x-2 px-4 py-2 rounded-full ${
                darkMode ? "bg-gray-700" : "bg-gray-100"
              }`}>
              <div className="flex items-center space-x-1">
                <FiDollarSign
                  className={`w-4 h-4 ${
                    restaurant.priceRange === "Budget"
                      ? "text-green-500"
                      : restaurant.priceRange === "Moderate"
                      ? "text-blue-500"
                      : "text-purple-500"
                  }`}
                />
                <span
                  className={`font-medium ${
                    darkMode ? "text-gray-300" : "text-gray-700"
                  }`}>
                  {restaurant.priceRange}
                </span>
              </div>
            </div>

            {/* Cuisine Tags */}
            {restaurant.cuisines && (
              <div className="flex flex-wrap gap-2">
                {restaurant.cuisines.slice(0, 3).map((cuisine, index) => (
                  <span
                    key={index}
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      darkMode
                        ? "bg-gray-700 text-gray-300"
                        : "bg-gray-200 text-gray-700"
                    }`}>
                    {cuisine}
                  </span>
                ))}
                {restaurant.cuisines.length > 3 && (
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      darkMode
                        ? "bg-gray-700 text-gray-400"
                        : "bg-gray-200 text-gray-500"
                    }`}>
                    +{restaurant.cuisines.length - 3} more
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons - Desktop */}
        <div className="hidden sm:flex flex-col space-y-3 lg:ml-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsFavorite(!isFavorite)}
            className={`p-4 rounded-xl transition-colors flex items-center justify-center ${
              isFavorite
                ? "bg-red-500 text-white shadow-lg"
                : darkMode
                ? "bg-gray-700 hover:bg-gray-600 text-gray-300"
                : "bg-gray-100 hover:bg-gray-200 text-gray-600"
            }`}>
            <FiHeart
              className={`w-6 h-6 ${isFavorite ? "fill-current" : ""}`}
            />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleDirections}
            className={`p-4 rounded-xl transition-colors flex items-center justify-center shadow-lg ${
              darkMode
                ? "bg-orange-500 hover:bg-orange-600 text-white"
                : "bg-orange-500 hover:bg-orange-600 text-white"
            }`}>
            <FiNavigation className="w-6 h-6" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

export default RestaurantHeader;
