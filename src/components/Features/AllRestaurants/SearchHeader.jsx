// components/SearchHeader.jsx
import React from "react";
import { motion } from "framer-motion";
import { FiSearch } from "react-icons/fi";

const SearchHeader = ({ darkMode, resultsCount, onFilterClick, error }) => {
  const hoverScale = { scale: 1.02, transition: { duration: 0.2 } };
  const tapScale = { scale: 0.98 };

  return (
    <>
      <motion.div
        className={`mb-8 rounded-xl shadow-lg p-6 ${
          darkMode ? "bg-gray-800" : "bg-white"
        }`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}>
        <div className="flex items-center justify-between">
          {/* Results Count */}
          <div className={`${darkMode ? "text-gray-300" : "text-gray-600"}`}>
            <span className="font-semibold">{resultsCount}</span> restaurant
            {resultsCount !== 1 ? "s" : ""} found
          </div>

          {/* Filter Button */}
          <motion.button
            onClick={onFilterClick}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
              darkMode
                ? "bg-orange-500 hover:bg-orange-600 text-white"
                : "bg-orange-500 hover:bg-orange-600 text-white"
            }`}
            whileHover={hoverScale}
            whileTap={tapScale}>
            <FiSearch className="w-4 h-4" />
            <span>Search & Filter</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Error Message */}
      {error && (
        <motion.div
          className={`mb-6 p-4 rounded-lg ${
            darkMode ? "bg-red-900/50 text-red-200" : "bg-red-100 text-red-700"
          }`}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}>
          {error}
        </motion.div>
      )}
    </>
  );
};

export default SearchHeader;
