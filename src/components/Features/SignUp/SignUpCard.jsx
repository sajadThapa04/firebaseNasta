// components/SignUpCard.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiUser,
  FiMapPin,
  FiPhone,
  FiChevronDown,
} from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { Button, Spinner } from "../../Ui";

// Country codes data
const COUNTRY_CODES = [
  { code: "+977", name: "Nepal", flag: "🇳🇵" },
  { code: "+1", name: "USA", flag: "🇺🇸" },
  { code: "+44", name: "UK", flag: "🇬🇧" },
  { code: "+61", name: "Australia", flag: "🇦🇺" },
  { code: "+65", name: "Singapore", flag: "🇸🇬" },
  { code: "+1", name: "Canada", flag: "🇨🇦" },
  { code: "+91", name: "India", flag: "🇮🇳" },
];

function SignUpCard({
  darkMode = false,
  isLoading = false,
  userType = "customer",
  onUserTypeChange = () => {},
  onSubmit = () => {},
  onGoogleSignUp = () => {},
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);

  // Set Nepal as default country
  const [selectedCountry, setSelectedCountry] = useState(COUNTRY_CODES[0]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm({
    defaultValues: {
      displayName: "",
      email: "",
      password: "",
      confirmPassword: "",
      userType: userType,
      phoneNumber: "",
      countryCode: "+977", // Set Nepal as default
    },
  });

  const password = watch("password");

  // Sync userType when it changes from parent
  React.useEffect(() => {
    setValue("userType", userType);
    setValue("countryCode", selectedCountry.code); // Sync country code
  }, [userType, setValue, selectedCountry]);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
      },
    },
  };

  const hoverScale = {
    scale: 1.02,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 10,
    },
  };

  const tapScale = {
    scale: 0.98,
  };

  const handleUserTypeSelection = (type) => {
    setValue("userType", type);
    onUserTypeChange(type);
  };

  const handleShowPasswordChange = () => {
    setShowPassword(!showPassword);
  };

  const handleShowConfirmPasswordChange = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const handleCountrySelect = (country) => {
    setSelectedCountry(country);
    setValue("countryCode", country.code);
    setShowCountryDropdown(false);
    console.log("Selected country:", country.code);
  };

  const handleFormSubmit = (data) => {
    console.log("Form data in SignUpCard:", data);
    console.log("Selected country code:", data.countryCode);
    console.log("Phone number before formatting:", data.phoneNumber);

    // Format phone data for restaurant owners
    if (data.userType === "restaurant_owner" && data.phoneNumber) {
      // Create a phone object with both country code and number
      data.phone = {
        countryCode: data.countryCode, // Save country code separately
        number: data.phoneNumber, // Save the number without country code
        fullNumber: `${data.countryCode}${data.phoneNumber}`, // Save combined number
      };

      // Remove the individual fields to avoid duplication
      delete data.phoneNumber;
      delete data.countryCode;

      console.log("Formatted phone data:", data.phone);
    }

    onSubmit(data);
  };

  return (
    <motion.div
      className={`w-full max-w-md rounded-2xl p-8 transition-colors ${
        darkMode
          ? "bg-gray-800 border border-gray-700"
          : "bg-white border border-gray-200"
      } shadow-xl`}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="text-center mb-8">
        <motion.div
          className="flex justify-center mb-4"
          whileHover={{ scale: 1.05 }}
          transition={{ type: "spring", stiffness: 400, damping: 10 }}
        >
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
              darkMode ? "bg-orange-900/20" : "bg-orange-100"
            }`}
          >
            <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">N</span>
            </div>
          </div>
        </motion.div>
        <h1
          className={`text-2xl font-bold mb-2 transition-colors ${
            darkMode ? "text-white" : "text-gray-900"
          }`}
        >
          Join{" "}
          <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
            Nasta
          </span>
        </h1>
        <p
          className={`text-sm transition-colors ${
            darkMode ? "text-gray-400" : "text-gray-600"
          }`}
        >
          Create your account to discover amazing restaurants or list your own
        </p>
      </motion.div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* User Type Selection */}
        <motion.div variants={itemVariants}>
          <label
            className={`block text-sm font-medium mb-3 transition-colors ${
              darkMode ? "text-gray-300" : "text-gray-700"
            }`}
          >
            I want to:
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label
              className={`relative flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 p-4 text-center transition-all ${
                userType === "customer"
                  ? darkMode
                    ? "border-orange-500 bg-orange-900/20"
                    : "border-orange-500 bg-orange-50"
                  : darkMode
                  ? "border-gray-600 bg-gray-700 hover:border-gray-500"
                  : "border-gray-300 bg-gray-50 hover:border-gray-400"
              }`}
            >
              <input
                type="radio"
                value="customer"
                className="sr-only"
                checked={userType === "customer"}
                onChange={() => handleUserTypeSelection("customer")}
              />
              <FiUser
                className={`w-6 h-6 mb-2 ${
                  userType === "customer"
                    ? "text-orange-500"
                    : darkMode
                    ? "text-gray-400"
                    : "text-gray-500"
                }`}
              />
              <span
                className={`text-sm font-medium ${
                  darkMode ? "text-white" : "text-gray-900"
                }`}
              >
                Find Food
              </span>
              <span
                className={`text-xs mt-1 ${
                  darkMode ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Food Lover
              </span>
            </label>

            <label
              className={`relative flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 p-4 text-center transition-all ${
                userType === "restaurant_owner"
                  ? darkMode
                    ? "border-orange-500 bg-orange-900/20"
                    : "border-orange-500 bg-orange-50"
                  : darkMode
                  ? "border-gray-600 bg-gray-700 hover:border-gray-500"
                  : "border-gray-300 bg-gray-50 hover:border-gray-400"
              }`}
            >
              <input
                type="radio"
                value="restaurant_owner"
                className="sr-only"
                checked={userType === "restaurant_owner"}
                onChange={() => handleUserTypeSelection("restaurant_owner")}
              />
              <FiMapPin
                className={`w-6 h-6 mb-2 ${
                  userType === "restaurant_owner"
                    ? "text-orange-500"
                    : darkMode
                    ? "text-gray-400"
                    : "text-gray-500"
                }`}
              />
              <span
                className={`text-sm font-medium ${
                  darkMode ? "text-white" : "text-gray-900"
                }`}
              >
                List Restaurant
              </span>
              <span
                className={`text-xs mt-1 ${
                  darkMode ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Business Owner
              </span>
            </label>
          </div>
        </motion.div>

        {/* Display Name Input */}
        <motion.div variants={itemVariants}>
          <label
            htmlFor="displayName"
            className={`block text-sm font-medium mb-2 transition-colors ${
              darkMode ? "text-gray-300" : "text-gray-700"
            }`}
          >
            {userType === "restaurant_owner" ? "Restaurant Name" : "Full Name"}
          </label>
          <div className="relative">
            <FiUser
              className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                darkMode ? "text-gray-500" : "text-gray-400"
              }`}
            />
            <input
              type="text"
              id="displayName"
              placeholder={
                userType === "restaurant_owner"
                  ? "Enter your restaurant name"
                  : "Enter your full name"
              }
              className={`w-full pl-10 pr-3 py-3 rounded-lg border transition-colors ${
                darkMode
                  ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-orange-500 focus:border-orange-500"
                  : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-orange-500 focus:border-orange-500"
              }`}
              {...register("displayName", {
                required:
                  userType === "restaurant_owner"
                    ? "Restaurant name is required"
                    : "Full name is required",
                minLength: {
                  value: 2,
                  message: "Must be at least 2 characters",
                },
              })}
            />
          </div>
          {errors.displayName && (
            <motion.p
              className="mt-1 text-sm text-red-500"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {errors.displayName.message}
            </motion.p>
          )}
        </motion.div>

        {/* Email Input */}
        <motion.div variants={itemVariants}>
          <label
            htmlFor="email"
            className={`block text-sm font-medium mb-2 transition-colors ${
              darkMode ? "text-gray-300" : "text-gray-700"
            }`}
          >
            Email Address
          </label>
          <div className="relative">
            <FiMail
              className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                darkMode ? "text-gray-500" : "text-gray-400"
              }`}
            />
            <input
              type="email"
              id="email"
              placeholder="Enter your email"
              className={`w-full pl-10 pr-3 py-3 rounded-lg border transition-colors ${
                darkMode
                  ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-orange-500 focus:border-orange-500"
                  : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-orange-500 focus:border-orange-500"
              }`}
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Invalid email address",
                },
              })}
            />
          </div>
          {errors.email && (
            <motion.p
              className="mt-1 text-sm text-red-500"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {errors.email.message}
            </motion.p>
          )}
        </motion.div>

        {/* Phone Number Input - Only for Restaurant Owners */}
        {userType === "restaurant_owner" && (
          <motion.div variants={itemVariants}>
            <label
              htmlFor="phoneNumber"
              className={`block text-sm font-medium mb-2 transition-colors ${
                darkMode ? "text-gray-300" : "text-gray-700"
              }`}
            >
              Restaurant Phone Number
            </label>
            <div className="flex space-x-3">
              {/* Country Code Dropdown */}
              <div className="relative w-32">
                <button
                  type="button"
                  className={`w-full pl-3 pr-8 py-3 rounded-lg border transition-colors flex items-center justify-between ${
                    darkMode
                      ? "bg-gray-700 border-gray-600 text-white"
                      : "bg-white border-gray-300 text-gray-900"
                  }`}
                  onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                >
                  <span className="flex items-center space-x-2">
                    <span>{selectedCountry.flag}</span>
                    <span>{selectedCountry.code}</span>
                  </span>
                  <FiChevronDown className="w-4 h-4" />
                </button>

                {/* Country Dropdown */}
                {showCountryDropdown && (
                  <motion.div
                    className={`absolute top-full left-0 right-0 mt-1 max-h-48 overflow-y-auto rounded-lg border shadow-lg z-10 ${
                      darkMode
                        ? "bg-gray-700 border-gray-600"
                        : "bg-white border-gray-300"
                    }`}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {COUNTRY_CODES.map((country) => (
                      <button
                        key={country.code}
                        type="button"
                        className={`w-full px-3 py-2 text-left hover:bg-orange-500 hover:text-white transition-colors flex items-center space-x-2 ${
                          darkMode
                            ? "text-white hover:bg-orange-600"
                            : "text-gray-900"
                        }`}
                        onClick={() => handleCountrySelect(country)}
                      >
                        <span>{country.flag}</span>
                        <span className="flex-1">{country.name}</span>
                        <span>{country.code}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </div>

              {/* Phone Number Input */}
              <div className="flex-1 relative">
                <FiPhone
                  className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                    darkMode ? "text-gray-500" : "text-gray-400"
                  }`}
                />
                <input
                  type="tel"
                  id="phoneNumber"
                  placeholder="Phone number"
                  className={`w-full pl-10 pr-3 py-3 rounded-lg border transition-colors ${
                    darkMode
                      ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-orange-500 focus:border-orange-500"
                      : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-orange-500 focus:border-orange-500"
                  }`}
                  {...register("phoneNumber", {
                    required: "Phone number is required for restaurant owners",
                    pattern: {
                      value: /^[0-9]{7,15}$/,
                      message: "Please enter a valid phone number",
                    },
                  })}
                />
              </div>
            </div>
            {errors.phoneNumber && (
              <motion.p
                className="mt-1 text-sm text-red-500"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {errors.phoneNumber.message}
              </motion.p>
            )}
            <input type="hidden" {...register("countryCode")} />
          </motion.div>
        )}

        {/* Password Input */}
        <motion.div variants={itemVariants}>
          <label
            htmlFor="password"
            className={`block text-sm font-medium mb-2 transition-colors ${
              darkMode ? "text-gray-300" : "text-gray-700"
            }`}
          >
            Password
          </label>
          <div className="relative">
            <FiLock
              className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                darkMode ? "text-gray-500" : "text-gray-400"
              }`}
            />
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              placeholder="Create a password"
              className={`w-full pl-10 pr-10 py-3 rounded-lg border transition-colors ${
                darkMode
                  ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-orange-500 focus:border-orange-500"
                  : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-orange-500 focus:border-orange-500"
              }`}
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 6,
                  message: "Password must be at least 6 characters",
                },
              })}
            />
            <button
              type="button"
              onClick={handleShowPasswordChange}
              className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${
                darkMode
                  ? "text-gray-400 hover:text-gray-300"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          {errors.password && (
            <motion.p
              className="mt-1 text-sm text-red-500"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {errors.password.message}
            </motion.p>
          )}
        </motion.div>

        {/* Confirm Password Input */}
        <motion.div variants={itemVariants}>
          <label
            htmlFor="confirmPassword"
            className={`block text-sm font-medium mb-2 transition-colors ${
              darkMode ? "text-gray-300" : "text-gray-700"
            }`}
          >
            Confirm Password
          </label>
          <div className="relative">
            <FiLock
              className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                darkMode ? "text-gray-500" : "text-gray-400"
              }`}
            />
            <input
              type={showConfirmPassword ? "text" : "password"}
              id="confirmPassword"
              placeholder="Confirm your password"
              className={`w-full pl-10 pr-10 py-3 rounded-lg border transition-colors ${
                darkMode
                  ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-orange-500 focus:border-orange-500"
                  : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-orange-500 focus:border-orange-500"
              }`}
              {...register("confirmPassword", {
                required: "Please confirm your password",
                validate: (value) =>
                  value === password || "Passwords do not match",
              })}
            />
            <button
              type="button"
              onClick={handleShowConfirmPasswordChange}
              className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${
                darkMode
                  ? "text-gray-400 hover:text-gray-300"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          {errors.confirmPassword && (
            <motion.p
              className="mt-1 text-sm text-red-500"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {errors.confirmPassword.message}
            </motion.p>
          )}
        </motion.div>

        {/* Submit Button */}
        <motion.div variants={itemVariants}>
          <Button
            type="submit"
            variant="primary"
            size="large"
            disabled={isLoading}
            className="w-full flex items-center justify-center py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
            whileHover={hoverScale}
            whileTap={tapScale}
          >
            {isLoading ? (
              <>
                <Spinner.Button />
                <span className="ml-2">Creating account...</span>
              </>
            ) : userType === "restaurant_owner" ? (
              "List My Restaurant"
            ) : (
              "Create Account"
            )}
          </Button>
        </motion.div>

        {/* Google Sign Up Option - Only for Customers */}
        {userType === "customer" && (
          <>
            {/* Divider */}
            <motion.div variants={itemVariants} className="relative">
              <div
                className={`absolute inset-0 flex items-center ${
                  darkMode ? "border-gray-700" : "border-gray-300"
                }`}
              >
                <div
                  className={`w-full border-t ${
                    darkMode ? "border-gray-700" : "border-gray-300"
                  }`}
                />
              </div>
              <div className="relative flex justify-center text-sm">
                <span
                  className={`px-2 transition-colors ${
                    darkMode
                      ? "bg-gray-800 text-gray-400"
                      : "bg-white text-gray-500"
                  }`}
                >
                  Or sign up with
                </span>
              </div>
            </motion.div>

            {/* Google Sign Up Button */}
            <motion.div variants={itemVariants}>
              <Button
                type="button"
                variant="outline"
                className={`w-full py-3 ${
                  darkMode
                    ? "bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
                    : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                } transition-colors`}
                onClick={onGoogleSignUp}
                disabled={isLoading}
                whileHover={hoverScale}
                whileTap={tapScale}
              >
                <FcGoogle className="w-5 h-5 mr-2" />
                Sign up with Google
              </Button>
            </motion.div>
          </>
        )}

        {/* Sign in link */}
        <motion.div variants={itemVariants} className="text-center">
          <p
            className={`text-sm transition-colors ${
              darkMode ? "text-gray-400" : "text-gray-600"
            }`}
          >
            Already have an account?{" "}
            <Link
              to="/login"
              className={`font-medium transition-colors ${
                darkMode
                  ? "text-orange-400 hover:text-orange-300"
                  : "text-orange-600 hover:text-orange-700"
              }`}
            >
              Sign in
            </Link>
          </p>
        </motion.div>
      </form>
    </motion.div>
  );
}

export default SignUpCard;
