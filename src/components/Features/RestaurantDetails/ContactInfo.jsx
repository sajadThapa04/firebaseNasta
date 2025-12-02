import React from "react";
import { motion } from "framer-motion";
import { FiPhone, FiGlobe } from "react-icons/fi";
import { TfiEmail } from "react-icons/tfi";

function ContactInfo({ restaurant, darkMode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
      className={`rounded-2xl shadow-lg p-6 ${
        darkMode ? "bg-gray-800" : "bg-white"
      }`}>
      <h3
        className={`text-xl font-semibold mb-4 ${
          darkMode ? "text-white" : "text-gray-900"
        }`}>
        Contact Information
      </h3>
      <div className="space-y-4">
        {restaurant.phone && (
          <div className="flex items-center space-x-3">
            <FiPhone
              className={`w-5 h-5 ${
                darkMode ? "text-blue-400" : "text-blue-500"
              }`}
            />
            <a
              href={`tel:${restaurant.phone}`}
              className={`hover:underline ${
                darkMode ? "text-gray-300" : "text-gray-600"
              }`}>
              {restaurant.phone}
            </a>
          </div>
        )}
        {restaurant.email && (
          <div className="flex items-center space-x-3">
            <TfiEmail
              className={`w-5 h-5 ${
                darkMode ? "text-green-400" : "text-green-500"
              }`}
            />
            <a
              href={`mailto:${restaurant.email}`}
              className={`hover:underline ${
                darkMode ? "text-gray-300" : "text-gray-600"
              }`}>
              {restaurant.email}
            </a>
          </div>
        )}
        {restaurant.website && (
          <div className="flex items-center space-x-3">
            <FiGlobe
              className={`w-5 h-5 ${
                darkMode ? "text-purple-400" : "text-purple-500"
              }`}
            />
            <a
              href={restaurant.website}
              target="_blank"
              rel="noopener noreferrer"
              className={`hover:underline ${
                darkMode ? "text-gray-300" : "text-gray-600"
              }`}>
              Visit Website
            </a>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default ContactInfo;
