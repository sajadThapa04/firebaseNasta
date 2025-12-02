// components/FilterModal.jsx
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiX,
  FiDollarSign,
  FiPocket,
  FiCreditCard,
  FiAward,
} from "react-icons/fi";

const FilterModal = ({
  darkMode,
  isOpen,
  onClose,
  searchTerm,
  onSearchChange,
  priceRange,
  onPriceRangeChange,
}) => {
  const priceRanges = [
    {
      label: "All",
      value: "All",
      icon: FiDollarSign,
      description: "All prices",
    },
    {
      label: "Budget",
      value: "Budget",
      icon: FiPocket,
      description: "Affordable dining",
    },
    {
      label: "Moderate",
      value: "Moderate",
      icon: FiCreditCard,
      description: "Reasonable prices",
    },
    {
      label: "Expensive",
      value: "Expensive",
      icon: FiAward,
      description: "Premium experience",
    },
  ];

  const hoverScale = { scale: 1.02, transition: { duration: 0.2 } };
  const tapScale = { scale: 0.98 };
  const modalVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.8 },
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}>
          <motion.div
            className={`rounded-xl shadow-lg w-full max-w-md ${
              darkMode ? "bg-gray-800" : "bg-white"
            }`}
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div
              className={`flex items-center justify-between p-6 border-b ${
                darkMode ? "border-gray-700" : "border-gray-200"
              }`}>
              <h3
                className={`text-lg font-semibold ${
                  darkMode ? "text-white" : "text-gray-900"
                }`}>
                Search & Filter
              </h3>
              <motion.button
                onClick={onClose}
                className={`p-2 rounded-lg transition-colors ${
                  darkMode
                    ? "hover:bg-gray-700 text-gray-300"
                    : "hover:bg-gray-100 text-gray-600"
                }`}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}>
                <FiX className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Search Bar */}
              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${
                    darkMode ? "text-gray-300" : "text-gray-700"
                  }`}>
                  Search
                </label>
                <div className="relative">
                  <FiSearch
                    className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                      darkMode ? "text-gray-400" : "text-gray-500"
                    }`}
                  />
                  <input
                    type="text"
                    placeholder="Search restaurants..."
                    value={searchTerm}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-lg border transition-colors ${
                      darkMode
                        ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-orange-500"
                        : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-orange-500"
                    } focus:outline-none focus:ring-2 focus:ring-orange-500/20`}
                  />
                </div>
              </div>

              {/* Price Range Filter */}
              <div>
                <label
                  className={`block text-sm font-medium mb-3 ${
                    darkMode ? "text-gray-300" : "text-gray-700"
                  }`}>
                  Price Range
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {priceRanges.map((range) => {
                    const IconComponent = range.icon;
                    return (
                      <motion.button
                        key={range.value}
                        onClick={() => onPriceRangeChange(range.value)}
                        className={`flex flex-col items-center p-4 rounded-lg border-2 transition-all ${
                          priceRange === range.value
                            ? darkMode
                              ? "border-orange-500 bg-orange-500/10 text-orange-400"
                              : "border-orange-500 bg-orange-50 text-orange-600"
                            : darkMode
                            ? "border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500"
                            : "border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-300"
                        }`}
                        whileHover={hoverScale}
                        whileTap={tapScale}>
                        <IconComponent className="w-6 h-6 mb-2" />
                        <span className="text-sm font-medium">
                          {range.label}
                        </span>
                        <span
                          className={`text-xs mt-1 ${
                            darkMode ? "text-gray-400" : "text-gray-500"
                          }`}>
                          {range.description}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div
              className={`flex justify-end p-6 border-t ${
                darkMode ? "border-gray-700" : "border-gray-200"
              }`}>
              <motion.button
                onClick={onClose}
                className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                  darkMode
                    ? "bg-orange-500 hover:bg-orange-600 text-white"
                    : "bg-orange-500 hover:bg-orange-600 text-white"
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}>
                Apply Filters
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FilterModal;
