// components/EmptyState.jsx
import React from "react";
import { motion } from "framer-motion";
import { FiSearch } from "react-icons/fi";

const EmptyState = ({ darkMode, hasRestaurants }) => {
  return (
    <motion.div
      className="text-center py-12"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}>
      <div
        className={`text-6xl mb-4 ${
          darkMode ? "text-gray-600" : "text-gray-300"
        }`}>
        <FiSearch />
      </div>
      <h3
        className={`text-xl font-bold mb-2 ${
          darkMode ? "text-white" : "text-gray-900"
        }`}>
        {hasRestaurants ? "No restaurants found" : "No restaurants available"}
      </h3>
      <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
        {hasRestaurants
          ? "Try adjusting your search criteria or filters."
          : "Check back later for new restaurant listings."}
      </p>
    </motion.div>
  );
};

export default EmptyState;
