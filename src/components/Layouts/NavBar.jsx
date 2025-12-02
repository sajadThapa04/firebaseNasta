// components/NavBar.jsx
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FiSun,
  FiMoon,
  FiX,
  FiMenu,
  FiMapPin,
  FiHome,
  FiDollarSign,
  FiInfo,
  FiUser,
  FiLogOut,
  FiPlus,
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";

function NavBar({
  darkMode = false,
  toggleDarkMode = () => {},
  user = null,
  onUserLogout = () => {},
  isAuthenticated = false,
  isRestaurantOwner = false,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Updated navigation items for restaurant app
  const navItems = [
    { label: "Home", path: "/", icon: FiHome, hideWhenAuth: false },
    {
      label: "Restaurants",
      path: "/restaurants",
      icon: FiMapPin,
      hideWhenAuth: false,
    },
    {
      label: "Pricing",
      path: "/pricing",
      icon: FiDollarSign,
      hideWhenAuth: true, // Hide for authenticated users
    },
    {
      label: "About",
      path: "/about",
      icon: FiInfo,
      hideWhenAuth: true, // Hide for authenticated users
    },
  ];

  // Restaurant owner specific items
  const ownerItems = [
    {
      label: "My Restaurant",
      path: "/my-restaurant",
      requiresAuth: true,
      requiresOwner: true,
      icon: FiMapPin,
    },
    {
      label: "Restaurant Manager",
      path: "/restaurant-manager",
      requiresAuth: true,
      requiresOwner: true,
      icon: FiMenu,
    },
  ];

  // Customer specific items
  const customerItems = [
    {
      label: "My Favorites",
      path: "/favorites",
      requiresAuth: true,
      requiresOwner: false,
      icon: FiUser,
    },
  ];

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    onUserLogout();
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
  };

  const handleLogin = () => {
    navigate("/login");
    setIsMenuOpen(false);
  };

  const handleSignup = () => {
    navigate("/signup");
    setIsMenuOpen(false);
  };

  const handleAddRestaurant = () => {
    if (isAuthenticated) {
      navigate("/add-restaurant");
    } else {
      navigate("/login");
    }
    setIsMenuOpen(false);
  };

  // Filter navigation items based on user role and authentication
  const filteredNavItems = [
    // Show regular nav items only if NOT a restaurant owner
    ...(isAuthenticated && isRestaurantOwner
      ? [] // Hide all regular nav items for restaurant owners
      : navItems.filter((item) => !item.hideWhenAuth || !isAuthenticated)),

    // Show owner items for restaurant owners, customer items for regular authenticated users
    ...(isAuthenticated && isRestaurantOwner
      ? ownerItems
      : isAuthenticated
      ? customerItems
      : []),
  ];

  // Get user initials for avatar
  const getUserInitials = () => {
    if (user?.displayName) {
      return user.displayName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    if (user?.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: -10, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 24,
      },
    },
  };

  const mobileMenuVariants = {
    closed: {
      opacity: 0,
      height: 0,
      transition: {
        duration: 0.3,
        ease: "easeInOut",
      },
    },
    open: {
      opacity: 1,
      height: "auto",
      transition: {
        duration: 0.4,
        ease: "easeOut",
      },
    },
  };

  const dropdownVariants = {
    closed: {
      opacity: 0,
      y: -10,
      transition: {
        duration: 0.2,
      },
    },
    open: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3,
        ease: "easeOut",
      },
    },
  };

  const hoverScale = {
    scale: 1.05,
    transition: { duration: 0.2 },
  };

  const tapScale = {
    scale: 0.98,
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isUserMenuOpen && !event.target.closest(".user-menu")) {
        setIsUserMenuOpen(false);
      }
      if (isMenuOpen && !event.target.closest(".mobile-menu")) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isUserMenuOpen, isMenuOpen]);

  return (
    <>
      {/* Desktop Navigation */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 border-b shadow-sm transition-colors duration-300 ${
          darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
        }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <motion.div
              className="flex items-center cursor-pointer"
              onClick={() => navigate("/")}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-lg">N</span>
                </div>
                <span
                  className={`text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent ${
                    darkMode ? "text-white" : "text-gray-900"
                  }`}>
                  Nasta
                </span>
              </div>
            </motion.div>

            {/* Desktop Nav Items */}
            <motion.div
              className="hidden md:flex items-center space-x-4"
              variants={containerVariants}
              initial="hidden"
              animate="visible">
              {filteredNavItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <motion.button
                    key={item.label}
                    onClick={() => navigate(item.path)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive(item.path)
                        ? darkMode
                          ? "text-orange-400 bg-gray-700 shadow-lg"
                          : "text-orange-600 bg-orange-50 shadow-lg border border-orange-200"
                        : darkMode
                        ? "text-gray-300 hover:text-orange-400 hover:bg-gray-700"
                        : "text-gray-700 hover:text-orange-600 hover:bg-gray-50"
                    }`}
                    variants={itemVariants}
                    whileHover={hoverScale}
                    whileTap={tapScale}>
                    {IconComponent && <IconComponent className="w-4 h-4" />}
                    <span>{item.label}</span>
                  </motion.button>
                );
              })}
            </motion.div>

            {/* Right side controls */}
            <div className="flex items-center space-x-3">
              {/* Add Restaurant Button - Only show for restaurant owners and non-authenticated users */}
              {(isRestaurantOwner || !isAuthenticated) && (
                <motion.button
                  onClick={handleAddRestaurant}
                  className="hidden md:flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 transition-all shadow-lg"
                  whileHover={{
                    scale: 1.05,
                    boxShadow: "0px 8px 25px rgba(249, 115, 22, 0.4)",
                  }}
                  whileTap={{ scale: 0.98 }}>
                  <FiPlus className="w-4 h-4" />
                  <span>Add Restaurant</span>
                </motion.button>
              )}

              {/* Dark mode toggle */}
              <motion.button
                onClick={toggleDarkMode}
                className={`p-2 rounded-lg transition-colors ${
                  darkMode
                    ? "text-gray-300 hover:bg-gray-700"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
                aria-label={
                  darkMode ? "Switch to light mode" : "Switch to dark mode"
                }
                whileHover={{ rotate: darkMode ? 20 : -20 }}
                whileTap={{ scale: 0.9 }}>
                {darkMode ? (
                  <FiSun className="w-5 h-5" />
                ) : (
                  <FiMoon className="w-5 h-5" />
                )}
              </motion.button>

              {/* Auth Buttons / User Menu */}
              {isAuthenticated ? (
                <>
                  {/* Desktop User Menu - Hidden on mobile */}
                  <div className="relative user-menu hidden md:block">
                    <motion.button
                      onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                      className={`flex items-center space-x-2 p-2 rounded-lg transition-colors ${
                        darkMode ? "hover:bg-gray-700" : "hover:bg-gray-100"
                      }`}
                      whileHover={hoverScale}
                      whileTap={tapScale}>
                      <motion.div
                        className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center text-white font-medium text-sm shadow-lg"
                        whileHover={{ rotate: 5 }}
                        whileTap={{ scale: 0.95 }}>
                        {getUserInitials()}
                      </motion.div>
                    </motion.button>

                    {/* User dropdown menu */}
                    <AnimatePresence>
                      {isUserMenuOpen && (
                        <motion.div
                          className={`absolute right-0 mt-2 w-56 rounded-xl shadow-xl py-2 ring-1 z-50 transition-colors ${
                            darkMode
                              ? "bg-gray-800 ring-gray-700"
                              : "bg-white ring-gray-200"
                          }`}
                          variants={dropdownVariants}
                          initial="closed"
                          animate="open"
                          exit="closed">
                          <div
                            className={`px-4 py-3 border-b ${
                              darkMode ? "border-gray-700" : "border-gray-100"
                            }`}>
                            <p
                              className={`text-sm font-semibold ${
                                darkMode ? "text-white" : "text-gray-900"
                              }`}>
                              {user?.displayName || "Welcome!"}
                            </p>
                            <p
                              className={`text-xs ${
                                darkMode ? "text-gray-400" : "text-gray-500"
                              }`}>
                              {user?.email || ""}
                            </p>
                            {isRestaurantOwner && (
                              <span className="inline-block mt-2 px-3 py-1 text-xs bg-orange-500 text-white rounded-full font-medium">
                                Restaurant Owner
                              </span>
                            )}
                          </div>

                          <motion.button
                            onClick={() => {
                              navigate("/profile");
                              setIsUserMenuOpen(false);
                            }}
                            className={`flex items-center w-full text-left px-4 py-3 text-sm transition-colors ${
                              darkMode
                                ? "text-gray-300 hover:bg-gray-700"
                                : "text-gray-700 hover:bg-gray-50"
                            }`}
                            whileHover={{ x: 5 }}
                            whileTap={{ scale: 0.98 }}>
                            <FiUser className="w-4 h-4 mr-3" />
                            My Profile
                          </motion.button>

                          {isRestaurantOwner && (
                            <motion.button
                              onClick={() => {
                                navigate("/my-restaurant");
                                setIsUserMenuOpen(false);
                              }}
                              className={`flex items-center w-full text-left px-4 py-3 text-sm transition-colors ${
                                darkMode
                                  ? "text-orange-400 hover:bg-gray-700"
                                  : "text-orange-600 hover:bg-orange-50"
                              }`}
                              whileHover={{ x: 5 }}
                              whileTap={{ scale: 0.98 }}>
                              <FiMapPin className="w-4 h-4 mr-3" />
                              Manage Restaurant
                            </motion.button>
                          )}

                          <div
                            className={`border-t my-1 ${
                              darkMode ? "border-gray-700" : "border-gray-100"
                            }`}></div>

                          <motion.button
                            onClick={handleLogout}
                            className={`flex items-center w-full text-left px-4 py-3 text-sm transition-colors ${
                              darkMode
                                ? "text-red-400 hover:bg-red-900/20"
                                : "text-red-600 hover:bg-red-50"
                            }`}
                            whileHover={{ x: 5 }}
                            whileTap={{ scale: 0.98 }}>
                            <FiLogOut className="w-4 h-4 mr-3" />
                            Logout
                          </motion.button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                <motion.div
                  className="hidden md:flex items-center space-x-3"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible">
                  <motion.button
                    onClick={handleLogin}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      darkMode
                        ? "text-gray-300 hover:text-orange-400 hover:bg-gray-700"
                        : "text-gray-700 hover:text-orange-600 hover:bg-gray-50"
                    }`}
                    variants={itemVariants}
                    whileHover={hoverScale}
                    whileTap={tapScale}>
                    Login
                  </motion.button>
                  <motion.button
                    onClick={handleSignup}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 transition-all shadow-lg"
                    variants={itemVariants}
                    whileHover={{
                      scale: 1.05,
                      boxShadow: "0px 8px 25px rgba(249, 115, 22, 0.4)",
                    }}
                    whileTap={{ scale: 0.98 }}>
                    Sign Up
                  </motion.button>
                </motion.div>
              )}

              {/* Mobile menu button */}
              <motion.button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className={`md:hidden p-2 rounded-lg transition-colors mobile-menu ${
                  darkMode
                    ? "text-gray-300 hover:bg-gray-700"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
                whileHover={{ rotate: 90 }}
                whileTap={{ scale: 0.9 }}>
                {isMenuOpen ? (
                  <FiX className="w-5 h-5" />
                ) : (
                  <FiMenu className="w-5 h-5" />
                )}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              className={`md:hidden border-t mobile-menu transition-colors ${
                darkMode
                  ? "bg-gray-800 border-gray-700"
                  : "bg-white border-gray-200"
              }`}
              variants={mobileMenuVariants}
              initial="closed"
              animate="open"
              exit="closed">
              <motion.div
                className="px-4 py-4 space-y-2"
                variants={containerVariants}
                initial="hidden"
                animate="visible">
                {/* Add Restaurant Button for Mobile - Only show for restaurant owners and non-authenticated users */}
                {(isRestaurantOwner || !isAuthenticated) && (
                  <motion.button
                    onClick={handleAddRestaurant}
                    className="flex items-center space-x-3 w-full text-left px-4 py-3 rounded-lg text-base font-medium text-white bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 transition-all shadow-lg"
                    variants={itemVariants}
                    whileHover={{ x: 5 }}
                    whileTap={{ scale: 0.98 }}>
                    <FiPlus className="w-5 h-5" />
                    <span>Add Restaurant</span>
                  </motion.button>
                )}

                {/* Mobile Nav Items */}
                {filteredNavItems.map((item) => {
                  const IconComponent = item.icon;
                  return (
                    <motion.button
                      key={item.label}
                      onClick={() => {
                        navigate(item.path);
                        setIsMenuOpen(false);
                      }}
                      className={`flex items-center space-x-3 w-full text-left px-4 py-3 rounded-lg text-base font-medium transition-colors ${
                        isActive(item.path)
                          ? darkMode
                            ? "text-orange-400 bg-gray-700"
                            : "text-orange-600 bg-orange-50 border border-orange-200"
                          : darkMode
                          ? "text-gray-300 hover:text-orange-400"
                          : "text-gray-700 hover:text-orange-600"
                      }`}
                      variants={itemVariants}
                      whileHover={{ x: 5 }}
                      whileTap={{ scale: 0.98 }}>
                      {IconComponent && <IconComponent className="w-5 h-5" />}
                      <span>{item.label}</span>
                    </motion.button>
                  );
                })}

                {/* Auth Buttons for Mobile */}
                {isAuthenticated ? (
                  <motion.div
                    className={`border-t pt-4 mt-4 space-y-2 ${
                      darkMode ? "border-gray-700" : "border-gray-200"
                    }`}
                    variants={containerVariants}>
                    <div className="px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <p
                        className={`text-sm font-semibold ${
                          darkMode ? "text-white" : "text-gray-900"
                        }`}>
                        {user?.displayName || "Welcome!"}
                      </p>
                      <p
                        className={`text-xs ${
                          darkMode ? "text-gray-400" : "text-gray-500"
                        }`}>
                        {user?.email || ""}
                      </p>
                      {isRestaurantOwner && (
                        <span className="inline-block mt-2 px-3 py-1 text-xs bg-orange-500 text-white rounded-full font-medium">
                          Restaurant Owner
                        </span>
                      )}
                    </div>

                    <motion.button
                      onClick={() => {
                        navigate("/profile");
                        setIsMenuOpen(false);
                      }}
                      className={`flex items-center w-full text-left px-4 py-3 text-base transition-colors ${
                        darkMode
                          ? "text-gray-300 hover:text-orange-400"
                          : "text-gray-700 hover:text-orange-600"
                      }`}
                      variants={itemVariants}
                      whileHover={{ x: 5 }}
                      whileTap={{ scale: 0.98 }}>
                      <FiUser className="w-5 h-5 mr-3" />
                      My Profile
                    </motion.button>

                    {isRestaurantOwner && (
                      <motion.button
                        onClick={() => {
                          navigate("/my-restaurant");
                          setIsMenuOpen(false);
                        }}
                        className={`flex items-center w-full text-left px-4 py-3 text-base transition-colors ${
                          darkMode ? "text-orange-400" : "text-orange-600"
                        }`}
                        variants={itemVariants}
                        whileHover={{ x: 5 }}
                        whileTap={{ scale: 0.98 }}>
                        <FiMapPin className="w-5 h-5 mr-3" />
                        Manage Restaurant
                      </motion.button>
                    )}

                    <motion.button
                      onClick={handleLogout}
                      className={`flex items-center w-full text-left px-4 py-3 text-base ${
                        darkMode ? "text-red-400" : "text-red-600"
                      }`}
                      variants={itemVariants}
                      whileHover={{ x: 5 }}
                      whileTap={{ scale: 0.98 }}>
                      <FiLogOut className="w-5 h-5 mr-3" />
                      Logout
                    </motion.button>
                  </motion.div>
                ) : (
                  <motion.div
                    className={`border-t pt-4 mt-4 space-y-2 ${
                      darkMode ? "border-gray-700" : "border-gray-200"
                    }`}
                    variants={containerVariants}>
                    <motion.button
                      onClick={handleLogin}
                      className={`flex items-center w-full text-left px-4 py-3 text-base transition-colors ${
                        darkMode
                          ? "text-gray-300 hover:text-orange-400"
                          : "text-gray-700 hover:text-orange-600"
                      }`}
                      variants={itemVariants}
                      whileHover={{ x: 5 }}
                      whileTap={{ scale: 0.98 }}>
                      <FiUser className="w-5 h-5 mr-3" />
                      Login
                    </motion.button>
                    <motion.button
                      onClick={handleSignup}
                      className="flex items-center w-full text-left px-4 py-3 text-base text-white bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 transition-colors rounded-lg"
                      variants={itemVariants}
                      whileHover={{ x: 5 }}
                      whileTap={{ scale: 0.98 }}>
                      <FiUser className="w-5 h-5 mr-3" />
                      Sign Up
                    </motion.button>
                  </motion.div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Spacer for fixed navbar */}
      <div className="h-16"></div>
    </>
  );
}

export default NavBar;
