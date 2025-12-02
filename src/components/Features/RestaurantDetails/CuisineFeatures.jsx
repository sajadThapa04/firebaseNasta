import React from "react";
import { motion } from "framer-motion";
import { FiCheckCircle } from "react-icons/fi";

function CuisineFeatures({ restaurant, darkMode }) {
  // Helper function to get cuisine tags from either array or string
  const getCuisineTags = (cuisineType) => {
    if (!cuisineType) return [];

    // If cuisineType is an array, use it directly
    if (Array.isArray(cuisineType)) {
      return cuisineType.map((cuisine) => cuisine.trim()).filter(Boolean);
    }

    // If cuisineType is a string (fallback for old data)
    if (typeof cuisineType === "string") {
      return cuisineType
        .split(",")
        .map((cuisine) => cuisine.trim())
        .filter(Boolean);
    }

    return [];
  };

  const cuisineTags = getCuisineTags(restaurant.cuisineType);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
      className={`rounded-2xl shadow-lg p-6 ${
        darkMode ? "bg-gray-800" : "bg-white"
      }`}>
      <h3
        className={`text-xl font-semibold mb-4 ${
          darkMode ? "text-white" : "text-gray-900"
        }`}>
        Cuisine & Features
      </h3>

      {/* Cuisine Types */}
      <div className="mb-6">
        <h4
          className={`font-medium mb-3 ${
            darkMode ? "text-gray-300" : "text-gray-600"
          }`}>
          Cuisine Types
        </h4>
        <div className="flex flex-wrap gap-2">
          {cuisineTags.length > 0 ? (
            cuisineTags.map((cuisine, index) => (
              <span
                key={index}
                className={`px-3 py-2 rounded-lg text-sm font-medium ${
                  darkMode
                    ? "bg-gray-700 text-gray-300"
                    : "bg-orange-100 text-orange-800"
                }`}>
                {cuisine}
              </span>
            ))
          ) : (
            <span
              className={`text-sm ${
                darkMode ? "text-gray-400" : "text-gray-500"
              }`}>
              No cuisine types specified
            </span>
          )}
        </div>
      </div>

      {/* Features */}
      {restaurant.features && restaurant.features.length > 0 && (
        <div>
          <h4
            className={`font-medium mb-3 ${
              darkMode ? "text-gray-300" : "text-gray-600"
            }`}>
            Amenities & Features
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {restaurant.features.slice(0, 12).map((feature, index) => (
              <div key={index} className="flex items-center space-x-2">
                <FiCheckCircle
                  className={`w-4 h-4 ${
                    darkMode ? "text-green-400" : "text-green-500"
                  }`}
                />
                <span
                  className={`text-sm ${
                    darkMode ? "text-gray-300" : "text-gray-600"
                  }`}>
                  {feature}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default CuisineFeatures;
