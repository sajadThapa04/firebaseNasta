// components/LoadingState.jsx
import React from "react";
import { motion } from "framer-motion";

const LoadingState = ({ darkMode }) => {
  return (
    <div
      className={`min-h-screen ${
        darkMode ? "bg-gray-900" : "bg-gray-50"
      } py-8`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, index) => (
            <motion.div
              key={index}
              className={`rounded-xl shadow-lg ${
                darkMode ? "bg-gray-800" : "bg-white"
              } p-6 animate-pulse`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: index * 0.1 }}>
              <div
                className={`h-48 rounded-lg mb-4 ${
                  darkMode ? "bg-gray-700" : "bg-gray-200"
                }`}></div>
              <div
                className={`h-4 rounded mb-2 ${
                  darkMode ? "bg-gray-700" : "bg-gray-200"
                }`}></div>
              <div
                className={`h-4 rounded w-2/3 ${
                  darkMode ? "bg-gray-700" : "bg-gray-200"
                }`}></div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoadingState;
