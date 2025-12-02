import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiCheckCircle,
  FiMapPin,
} from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import {
  loginUser,
  loginWithGoogle,
  selectAuthLoading,
  selectAuthError,
  selectIsAuthenticated,
  clearError,
  selectAuthChecked,
} from "../stores/slices/auth.slice";
import { Button, Spinner, Toast } from "../components/Ui";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("info");
  const [darkMode, setDarkMode] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const loading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const authChecked = useSelector(selectAuthChecked);

  const formData = watch();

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

  // Get dark mode from document class
  useEffect(() => {
    const checkDarkMode = () => {
      const isDark = document.documentElement.classList.contains("dark");
      setDarkMode(isDark);
    };

    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  // Check for success message from signup redirect
  useEffect(() => {
    if (location.state?.message) {
      setToastMessage(location.state.message);
      setToastType("success");
      setShowToast(true);

      // Clear the location state to prevent showing the message again on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  // Handle authentication and redirect
  useEffect(() => {
    if (isAuthenticated && authChecked) {
      // Show success message when user is authenticated
      setToastMessage("Successfully logged in! Welcome back to Nasta.");
      setToastType("success");
      setShowToast(true);

      // Set a timer to show the redirecting state after the toast is visible
      const redirectTimer = setTimeout(() => {
        setShowToast(false);
        setIsRedirecting(true);

        // Navigate after a brief moment to show the redirecting spinner
        const navigateTimer = setTimeout(() => {
          // Redirect based on user type (you might want to get this from user profile)
          navigate("/restaurants");
        }, 1000);

        return () => clearTimeout(navigateTimer);
      }, 2000);

      return () => clearTimeout(redirectTimer);
    }
  }, [isAuthenticated, navigate, authChecked]);

  // Show toast on error
  useEffect(() => {
    if (error) {
      setToastMessage(error.userFriendlyMessage || error.message);
      setToastType("error");
      setShowToast(true);
      dispatch(clearError());

      const timer = setTimeout(() => setShowToast(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  const onSubmit = async (data) => {
    try {
      await dispatch(loginUser(data)).unwrap();
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleGoogleLogin = () => {
    dispatch(loginWithGoogle());
  };

  // Show loading spinner only during the redirect phase
  if (isRedirecting) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          darkMode
            ? "bg-gray-900"
            : "bg-gradient-to-br from-orange-50 to-red-50"
        }`}
      >
        <Spinner.FullPage
          message="Taking you to amazing restaurants..."
          darkMode={darkMode}
        />
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        darkMode ? "bg-gray-900" : "bg-gradient-to-br from-orange-50 to-red-50"
      }`}
    >
      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <Toast
            message={toastMessage}
            type={toastType}
            duration={toastType === "success" ? 2000 : 5000}
            onClose={() => setShowToast(false)}
            darkMode={darkMode}
          />
        )}
      </AnimatePresence>

      <div className="flex items-center justify-center min-h-screen py-12 px-4 sm:px-6 lg:px-8">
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
              <div className="flex items-center space-x-3">
                <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-xl">N</span>
                </div>
              </div>
            </motion.div>
            <h1
              className={`text-2xl font-bold mb-2 transition-colors ${
                darkMode ? "text-white" : "text-gray-900"
              }`}
            >
              Welcome back to{" "}
              <span className="bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                Nasta
              </span>
            </h1>
            <p
              className={`text-sm transition-colors ${
                darkMode ? "text-gray-400" : "text-gray-600"
              }`}
            >
              Sign in to discover amazing restaurants or manage your business
            </p>
          </motion.div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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
                  placeholder="Enter your password"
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
                  onClick={() => setShowPassword(!showPassword)}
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

            {/* Remember Me & Forgot Password */}
            <motion.div
              variants={itemVariants}
              className="flex items-center justify-between"
            >
              <label className="flex items-center">
                <input
                  type="checkbox"
                  className={`w-4 h-4 rounded transition-colors ${
                    darkMode
                      ? "text-orange-500 bg-gray-700 border-gray-600 focus:ring-orange-500"
                      : "text-orange-600 bg-white border-gray-300 focus:ring-orange-500"
                  }`}
                />
                <span
                  className={`ml-2 text-sm transition-colors ${
                    darkMode ? "text-gray-400" : "text-gray-600"
                  }`}
                >
                  Remember me
                </span>
              </label>

              <Link
                to="/forgot-password"
                className={`text-sm font-medium transition-colors ${
                  darkMode
                    ? "text-orange-400 hover:text-orange-300"
                    : "text-orange-600 hover:text-orange-700"
                }`}
              >
                Forgot password?
              </Link>
            </motion.div>

            {/* Submit Button */}
            <motion.div variants={itemVariants}>
              <Button
                type="submit"
                variant="primary"
                size="large"
                disabled={loading || !formData.email || !formData.password}
                className="w-full flex items-center justify-center py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                whileHover={hoverScale}
                whileTap={tapScale}
              >
                {loading ? (
                  <>
                    <Spinner.Button />
                    <span className="ml-2">Signing in...</span>
                  </>
                ) : (
                  "Sign in to Nasta"
                )}
              </Button>
            </motion.div>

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
                  Or continue with
                </span>
              </div>
            </motion.div>

            {/* Google Login Button */}
            <motion.div variants={itemVariants}>
              <Button
                type="button"
                variant="outline"
                className={`w-full py-3 ${
                  darkMode
                    ? "bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
                    : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                } transition-colors`}
                onClick={handleGoogleLogin}
                disabled={loading}
                whileHover={hoverScale}
                whileTap={tapScale}
              >
                <FcGoogle className="w-5 h-5 mr-2" />
                Continue with Google
              </Button>
            </motion.div>

            {/* Restaurant Owner Section */}
            <motion.div
              variants={itemVariants}
              className={`p-4 rounded-lg border ${
                darkMode
                  ? "bg-gray-700/50 border-gray-600"
                  : "bg-orange-50 border-orange-200"
              }`}
            >
              <div className="flex items-center space-x-3 mb-2">
                <FiMapPin
                  className={`w-5 h-5 ${
                    darkMode ? "text-orange-400" : "text-orange-600"
                  }`}
                />
                <h3
                  className={`text-sm font-semibold ${
                    darkMode ? "text-white" : "text-gray-900"
                  }`}
                >
                  Restaurant Owner?
                </h3>
              </div>
              <p
                className={`text-xs mb-3 ${
                  darkMode ? "text-gray-400" : "text-gray-600"
                }`}
              >
                List your restaurant and reach thousands of food lovers
              </p>
              <Link
                to="/signup?type=restaurant_owner"
                className={`text-sm font-medium transition-colors ${
                  darkMode
                    ? "text-orange-400 hover:text-orange-300"
                    : "text-orange-600 hover:text-orange-700"
                }`}
              >
                Create business account →
              </Link>
            </motion.div>

            {/* Sign up link */}
            <motion.div variants={itemVariants} className="text-center">
              <p
                className={`text-sm transition-colors ${
                  darkMode ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Don't have an account?{" "}
                <Link
                  to="/signup"
                  className={`font-medium transition-colors ${
                    darkMode
                      ? "text-orange-400 hover:text-orange-300"
                      : "text-orange-600 hover:text-orange-700"
                  }`}
                >
                  Sign up
                </Link>
              </p>
            </motion.div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}

export default Login;
