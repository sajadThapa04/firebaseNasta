// components/AddRestaurantSections/FeaturesSection.jsx
import React from "react";
import { motion } from "framer-motion";
const FeaturesSection = ({ darkMode, watch, setValue }) => {
  // Available features for restaurants
  const availableFeatures = [
    "Outdoor Seating",
    "WiFi",
    "Parking",
    "Takeout",
    "Delivery",
    "Reservations",
    "Wheelchair Accessible",
    "Live Music",
    "Alcohol Served",
    "Family Friendly",
    "Vegetarian Options",
    "Vegan Options",
    "Gluten-Free Options",
    "Air Conditioning",
    "Heating",
    "Credit Cards Accepted",
    "Cash Only",
    "Catering",
    "Private Dining",
    "Outdoor Heating",
    "Pet Friendly",
    "Valet Parking",
    "Happy Hour",
    "Late Night",
    "Breakfast",
    "Lunch",
    "Dinner",
    "Brunch",
    "Buffet",
    "BYOB",
  ];

  // Handle feature selection
  const handleFeatureToggle = (feature) => {
    const currentFeatures = watch("features") || [];
    const updatedFeatures = currentFeatures.includes(feature)
      ? currentFeatures.filter((f) => f !== feature)
      : [...currentFeatures, feature];

    setValue("features", updatedFeatures);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}>
      <h2
        className={`text-xl font-semibold mb-6 ${
          darkMode ? "text-white" : "text-gray-900"
        }`}>
        Features & Amenities
      </h2>

      <div className="mb-4">
        <p
          className={`text-sm ${darkMode ? "text-gray-300" : "text-gray-600"}`}>
          Select all features and amenities that apply to your restaurant. This
          helps customers find exactly what they're looking for.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto p-2">
        {availableFeatures.map((feature) => (
          <label
            key={feature}
            className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-all ${
              watch("features")?.includes(feature)
                ? darkMode
                  ? "bg-orange-900/20 border-orange-500 shadow-md"
                  : "bg-orange-50 border-orange-500 shadow-md"
                : darkMode
                ? "bg-gray-700 border-gray-600 hover:border-gray-500 hover:bg-gray-600"
                : "bg-white border-gray-300 hover:border-gray-400 hover:bg-gray-50"
            }`}>
            <input
              type="checkbox"
              value={feature}
              checked={watch("features")?.includes(feature) || false}
              onChange={() => handleFeatureToggle(feature)}
              className="rounded border-gray-300 text-orange-500 focus:ring-orange-500"
            />
            <span
              className={`text-sm font-medium ${
                darkMode ? "text-gray-300" : "text-gray-700"
              }`}>
              {feature}
            </span>
          </label>
        ))}
      </div>

      <div className="mt-4 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
        <p
          className={`text-sm ${darkMode ? "text-blue-300" : "text-blue-700"}`}>
          <strong>Selected Features:</strong> {watch("features")?.length || 0}{" "}
          of {availableFeatures.length}
        </p>
        {watch("features")?.length > 0 && (
          <p
            className={`text-xs mt-1 ${
              darkMode ? "text-blue-400" : "text-blue-600"
            }`}>
            {watch("features")?.join(", ")}
          </p>
        )}
      </div>
    </motion.section>
  );
};

export default FeaturesSection;
