// components/AddRestaurantSections/BasicInfoSection.jsx
import React from "react";
import { motion } from "framer-motion";
import CreatableSelect from "react-select/creatable";
import {
  BanknotesIcon,
  CurrencyDollarIcon,
  CreditCardIcon,
  BuildingLibraryIcon,
  LightBulbIcon,
  CheckBadgeIcon,
} from "@heroicons/react/24/outline";
import {
  BanknotesIcon as BanknotesSolid,
  CurrencyDollarIcon as CurrencyDollarSolid,
  CreditCardIcon as CreditCardSolid,
  BuildingLibraryIcon as BuildingLibrarySolid,
} from "@heroicons/react/24/solid";

const defaultCuisines = [
  { value: "Dal-Bhat (Traditional Set Meal)", label: "Dal-Bhat" },
  { value: "Newari Cuisine", label: "Newari" },
  { value: "Thakali Cuisine", label: "Thakali" },
  { value: "Tibetan-Inspired", label: "Tibetan" },
  { value: "Street Food & Snacks", label: "Street Food" },
  { value: "Modern Nepali Fusion", label: "Modern Nepali Fusion" },
  { value: "Himalayan", label: "Himalayan" },
  { value: "Vegetarian", label: "Vegetarian" },
  { value: "Non-Veg Specials", label: "Non-Veg Specials" },
  { value: "Desserts & Sweets", label: "Desserts" },
  { value: "Beverages (Tea, Aila, Tongba, Lassi)", label: "Beverages" },
];

const BasicInfoSection = ({ darkMode, register, errors, watch, setValue }) => {
  // Price ranges (unchanged)
  const priceRanges = [
    {
      value: "Budget Friendly",
      label: "Budget Friendly",
      icon: BanknotesIcon,
      solidIcon: BanknotesSolid,
      description: "Typically under NPR 500 per person",
      range: "Under NPR 500",
      color: "emerald",
    },
    {
      value: "Moderate",
      label: "Moderate",
      icon: CurrencyDollarIcon,
      solidIcon: CurrencyDollarSolid,
      description: "NPR 500 - 1,500 per person",
      range: "NPR 500 - 1,500",
      color: "blue",
    },
    {
      value: "Premium",
      label: "Premium",
      icon: CreditCardIcon,
      solidIcon: CreditCardSolid,
      description: "NPR 1,500 - 3,000 per person",
      range: "NPR 1,500 - 3,000",
      color: "purple",
    },
    {
      value: "Luxury",
      label: "Luxury",
      icon: BuildingLibraryIcon,
      solidIcon: BuildingLibrarySolid,
      description: "Above NPR 3,000 per person",
      range: "Above NPR 3,000",
      color: "amber",
    },
  ];

  const selectedPriceRange = watch("priceRange");
  const currentPriceRange = priceRanges.find(
    (range) => range.value === selectedPriceRange
  );

  // Color classes mapping (unchanged)
  const colorClasses = {
    emerald: {
      selected: {
        bg: "bg-emerald-500",
        border: "border-emerald-500",
        text: "text-white",
        light: "text-emerald-100",
        shadow: "shadow-lg shadow-emerald-500/25",
        badge: "bg-emerald-500",
      },
    },
    blue: {
      selected: {
        bg: "bg-blue-500",
        border: "border-blue-500",
        text: "text-white",
        light: "text-blue-100",
        shadow: "shadow-lg shadow-blue-500/25",
        badge: "bg-blue-500",
      },
    },
    purple: {
      selected: {
        bg: "bg-purple-500",
        border: "border-purple-500",
        text: "text-white",
        light: "text-purple-100",
        shadow: "shadow-lg shadow-purple-500/25",
        badge: "bg-purple-500",
      },
    },
    amber: {
      selected: {
        bg: "bg-amber-500",
        border: "border-amber-500",
        text: "text-white",
        light: "text-amber-100",
        shadow: "shadow-lg shadow-amber-500/25",
        badge: "bg-amber-500",
      },
    },
  };

  // Animation variants (unchanged)
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 100, damping: 15 },
    },
  };
  const priceButtonVariants = {
    initial: { scale: 1, y: 0 },
    hover: { scale: 1.02, y: -2 },
    tap: { scale: 0.98, y: 0 },
    selected: { scale: 1.05, y: -2 },
  };
  const iconVariants = {
    initial: { scale: 1, rotate: 0 },
    hover: { scale: 1.1, rotate: 5 },
    selected: { scale: 1.15, rotate: 0 },
  };

  return (
    <motion.section
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, y: -20 }}>
      <motion.h2
        variants={itemVariants}
        className={`text-xl font-semibold mb-6 ${
          darkMode ? "text-white" : "text-gray-900"
        }`}>
        Basic Information
      </motion.h2>

      <div className="space-y-6">
        {/* Restaurant Name */}
        <motion.div variants={itemVariants}>
          <label
            className={`block text-sm font-medium mb-2 ${
              darkMode ? "text-gray-300" : "text-gray-700"
            }`}>
            Restaurant Name *
          </label>
          <input
            type="text"
            {...register("name", { required: "Restaurant name is required" })}
            className={`w-full px-3 py-2 rounded-lg border transition-colors ${
              darkMode
                ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-orange-500 focus:border-orange-500"
                : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-orange-500 focus:border-orange-500"
            } ${errors.name ? "border-red-500" : ""}`}
            placeholder="Enter restaurant name"
          />
          {errors.name && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-1 text-sm text-red-500">
              {errors.name.message}
            </motion.p>
          )}
        </motion.div>

        {/* Cuisine Type - Creatable Multi-Select */}
        <motion.div variants={itemVariants}>
          <label
            className={`block text-sm font-medium mb-2 ${
              darkMode ? "text-gray-300" : "text-gray-700"
            }`}>
            Cuisine Type *
          </label>
          <CreatableSelect
            isMulti
            options={defaultCuisines}
            placeholder="Select or type cuisine..."
            value={(watch("cuisineType") || []).map((cuisine) => ({
              value: cuisine,
              label: cuisine,
            }))}
            onChange={(selected) =>
              setValue(
                "cuisineType",
                selected ? selected.map((opt) => opt.value) : []
              )
            }
            styles={{
              control: (base) => ({
                ...base,
                backgroundColor: darkMode ? "#374151" : "#ffffff",
                borderColor: darkMode ? "#4b5563" : "#d1d5db",
                color: darkMode ? "#f9fafb" : "#111827",
              }),
              multiValue: (base) => ({
                ...base,
                backgroundColor: darkMode ? "#6b7280" : "#e5e7eb",
              }),
              multiValueLabel: (base) => ({
                ...base,
                color: darkMode ? "#f9fafb" : "#111827",
              }),
              placeholder: (base) => ({
                ...base,
                color: darkMode ? "#d1d5db" : "#9ca3af",
              }),
            }}
          />
          {(!watch("cuisineType") || watch("cuisineType").length === 0) && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-1 text-sm text-red-500">
              Please select at least one cuisine type
            </motion.p>
          )}
        </motion.div>

        {/* Price Range Section (unchanged) */}
        <motion.div variants={itemVariants}>
          {/* ... existing price range code ... */}
          {/* Keep your existing price range cards, dynamic description, helper text */}
        </motion.div>

        {/* Description */}
        <motion.div variants={itemVariants}>
          <label
            className={`block text-sm font-medium mb-2 ${
              darkMode ? "text-gray-300" : "text-gray-700"
            }`}>
            Description *
          </label>
          <textarea
            {...register("description", {
              required: "Description is required",
              minLength: {
                value: 50,
                message: "Description should be at least 50 characters",
              },
            })}
            rows={4}
            className={`w-full px-3 py-2 rounded-lg border transition-colors ${
              darkMode
                ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-orange-500 focus:border-orange-500"
                : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-orange-500 focus:border-orange-500"
            } ${errors.description ? "border-red-500" : ""}`}
            placeholder="Describe your restaurant, special dishes, ambiance, history, etc."
          />
          {errors.description && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-1 text-sm text-red-500">
              {errors.description.message}
            </motion.p>
          )}
          <div className="flex justify-between items-center mt-1">
            <p
              className={`text-xs ${
                darkMode ? "text-gray-400" : "text-gray-500"
              }`}>
              {watch("description")?.length || 0}/50 characters minimum
            </p>
            {watch("description")?.length >= 50 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-xs text-green-500 font-medium flex items-center space-x-1">
                <CheckBadgeIcon className="w-3 h-3" />
                <span>Good length!</span>
              </motion.span>
            )}
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
};

export default BasicInfoSection;
