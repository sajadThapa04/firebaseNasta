// components/FootersLayouts.jsx
import React from "react";
import {
  FiInstagram,
  FiFacebook,
  FiArrowUp,
  FiHelpCircle,
  FiShield,
  FiStar,
  FiMapPin,
  FiPhone,
  FiMail,
  FiClock,
  FiHeart,
} from "react-icons/fi";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

function FootersLayouts({ darkMode = false }) {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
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

  const hoverScale = {
    scale: 1.05,
    transition: { duration: 0.2 },
  };

  const tapScale = {
    scale: 0.98,
  };

  // Social media URLs
  const socialLinks = {
    facebook: "https://www.facebook.com/",
    instagram: "https://www.instagram.com/",
  };

  const openSocialLink = (platform) => {
    window.open(socialLinks[platform], "_blank", "noopener,noreferrer");
  };

  return (
    <footer
      className={`border-t mt-auto transition-colors duration-300 ${
        darkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <motion.div
          className="py-12 grid grid-cols-1 md:grid-cols-4 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {/* Brand Section */}
          <motion.div
            className="col-span-1 md:col-span-2"
            variants={itemVariants}
          >
            <motion.div
              className="inline-flex items-center space-x-3 mb-4 cursor-pointer"
              onClick={() => navigate("/")}
              whileHover={hoverScale}
              whileTap={tapScale}
            >
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">N</span>
              </div>
              <span
                className={`text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent ${
                  darkMode ? "text-white" : "text-gray-900"
                }`}
              >
                Nasta
              </span>
            </motion.div>
            <p
              className={`text-sm max-w-md mb-6 transition-colors ${
                darkMode ? "text-gray-400" : "text-gray-600"
              }`}
            >
              Connecting food lovers with amazing local restaurants. Discover
              hidden gems, explore menus, and support small businesses in your
              community. Restaurants can share their unique flavors and
              specialties, reaching new food enthusiasts and creating
              unforgettable dining experiences.
            </p>

            {/* Contact Info */}
            <div className="space-y-2 mb-6">
              <div className="flex items-center space-x-3">
                <FiMail
                  className={`w-4 h-4 ${
                    darkMode ? "text-orange-400" : "text-orange-600"
                  }`}
                />
                <span
                  className={`text-sm ${
                    darkMode ? "text-gray-400" : "text-gray-600"
                  }`}
                >
                  hello@nasta.com
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <FiPhone
                  className={`w-4 h-4 ${
                    darkMode ? "text-orange-400" : "text-orange-600"
                  }`}
                />
                <span
                  className={`text-sm ${
                    darkMode ? "text-gray-400" : "text-gray-600"
                  }`}
                >
                  +91 98765 43210
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <FiClock
                  className={`w-4 h-4 ${
                    darkMode ? "text-orange-400" : "text-orange-600"
                  }`}
                />
                <span
                  className={`text-sm ${
                    darkMode ? "text-gray-400" : "text-gray-600"
                  }`}
                >
                  Support: 9AM - 9PM
                </span>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex space-x-4">
              <motion.button
                className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200 group ${
                  darkMode
                    ? "bg-gray-800 hover:bg-orange-900/30"
                    : "bg-gray-100 hover:bg-orange-100"
                }`}
                aria-label="Facebook"
                onClick={() => openSocialLink("facebook")}
                whileHover={hoverScale}
                whileTap={tapScale}
              >
                <FiFacebook
                  className={`w-5 h-5 transition-colors duration-200 ${
                    darkMode
                      ? "text-gray-400 group-hover:text-orange-400"
                      : "text-gray-600 group-hover:text-orange-600"
                  }`}
                />
              </motion.button>
              <motion.button
                className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200 group ${
                  darkMode
                    ? "bg-gray-800 hover:bg-orange-900/30"
                    : "bg-gray-100 hover:bg-orange-100"
                }`}
                aria-label="Instagram"
                onClick={() => openSocialLink("instagram")}
                whileHover={hoverScale}
                whileTap={tapScale}
              >
                <FiInstagram
                  className={`w-5 h-5 transition-colors duration-200 ${
                    darkMode
                      ? "text-gray-400 group-hover:text-orange-400"
                      : "text-gray-600 group-hover:text-orange-600"
                  }`}
                />
              </motion.button>
            </div>
          </motion.div>

          {/* For Restaurants */}
          <motion.div variants={itemVariants}>
            <h3
              className={`text-sm font-semibold uppercase tracking-wider mb-4 transition-colors ${
                darkMode ? "text-gray-200" : "text-gray-900"
              }`}
            >
              For Restaurants
            </h3>
            <ul className="space-y-3">
              {[
                {
                  path: "/add-restaurant",
                  text: "List Your Restaurant",
                },
                {
                  path: "/pricing",
                  text: "Pricing Plans",
                },
                {
                  path: "/success-stories",
                  text: "Success Stories",
                },
                {
                  path: "/restaurant-guide",
                  text: "Getting Started Guide",
                },
              ].map((item, index) => (
                <motion.li
                  key={index}
                  whileHover={hoverScale}
                  whileTap={tapScale}
                >
                  <button
                    onClick={() => navigate(item.path)}
                    className={`w-full text-left text-sm transition-colors duration-200 ${
                      darkMode
                        ? "text-gray-400 hover:text-orange-400"
                        : "text-gray-600 hover:text-orange-600"
                    }`}
                  >
                    {item.text}
                  </button>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* For Food Lovers */}
          <motion.div variants={itemVariants}>
            <h3
              className={`text-sm font-semibold uppercase tracking-wider mb-4 transition-colors ${
                darkMode ? "text-gray-200" : "text-gray-900"
              }`}
            >
              For Food Lovers
            </h3>
            <ul className="space-y-3">
              {[
                {
                  path: "/restaurants",
                  text: "Browse Restaurants",
                },
                {
                  path: "/cities",
                  text: "Explore by City",
                },
                {
                  path: "/cuisines",
                  text: "Cuisine Types",
                },
                {
                  path: "/food-blog",
                  text: "Food Blog",
                },
              ].map((item, index) => (
                <motion.li
                  key={index}
                  whileHover={hoverScale}
                  whileTap={tapScale}
                >
                  <button
                    onClick={() => navigate(item.path)}
                    className={`w-full text-left text-sm transition-colors duration-200 ${
                      darkMode
                        ? "text-gray-400 hover:text-orange-400"
                        : "text-gray-600 hover:text-orange-600"
                    }`}
                  >
                    {item.text}
                  </button>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Support Links */}
          <motion.div variants={itemVariants}>
            <h3
              className={`text-sm font-semibold uppercase tracking-wider mb-4 transition-colors ${
                darkMode ? "text-gray-200" : "text-gray-900"
              }`}
            >
              Help & Support
            </h3>
            <ul className="space-y-3">
              <motion.li whileHover={hoverScale} whileTap={tapScale}>
                <button
                  onClick={() => navigate("/faq")}
                  className={`w-full text-left text-sm transition-colors duration-200 flex items-center space-x-2 ${
                    darkMode
                      ? "text-gray-400 hover:text-orange-400"
                      : "text-gray-600 hover:text-orange-600"
                  }`}
                >
                  <FiHelpCircle className="w-4 h-4" />
                  <span>FAQ</span>
                </button>
              </motion.li>
              <motion.li whileHover={hoverScale} whileTap={tapScale}>
                <button
                  onClick={() => navigate("/privacy")}
                  className={`w-full text-left text-sm transition-colors duration-200 flex items-center space-x-2 ${
                    darkMode
                      ? "text-gray-400 hover:text-orange-400"
                      : "text-gray-600 hover:text-orange-600"
                  }`}
                >
                  <FiShield className="w-4 h-4" />
                  <span>Privacy Policy</span>
                </button>
              </motion.li>
              <motion.li whileHover={hoverScale} whileTap={tapScale}>
                <button
                  onClick={() => navigate("/terms")}
                  className={`w-full text-left text-sm transition-colors duration-200 flex items-center space-x-2 ${
                    darkMode
                      ? "text-gray-400 hover:text-orange-400"
                      : "text-gray-600 hover:text-orange-600"
                  }`}
                >
                  <FiStar className="w-4 h-4" />
                  <span>Terms of Service</span>
                </button>
              </motion.li>
              <motion.li whileHover={hoverScale} whileTap={tapScale}>
                <button
                  className={`w-full text-left text-sm transition-colors duration-200 flex items-center space-x-2 ${
                    darkMode
                      ? "text-gray-400 hover:text-orange-400"
                      : "text-gray-600 hover:text-orange-600"
                  }`}
                  onClick={() => navigate("/contact")}
                >
                  <FiMail className="w-4 h-4" />
                  <span>Contact Us</span>
                </button>
              </motion.li>
            </ul>
          </motion.div>
        </motion.div>

        {/* Features Highlight */}
        <motion.div
          className={`py-8 border-t grid grid-cols-1 md:grid-cols-3 gap-6 ${
            darkMode ? "border-gray-700" : "border-gray-200"
          }`}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          {[
            {
              icon: FiMapPin,
              title: "Local Discovery",
              description: "Find hidden culinary gems in your neighborhood",
              color: "text-orange-500",
            },
            {
              icon: FiHeart,
              title: "Support Small Businesses",
              description: "Help local restaurants thrive and grow",
              color: "text-red-500",
            },
            {
              icon: FiStar,
              title: "Verified Menus",
              description: "Accurate, up-to-date menus from restaurants",
              color: "text-yellow-500",
            },
          ].map((feature, index) => (
            <motion.div
              key={index}
              className="text-center"
              whileHover={{ scale: 1.05 }}
            >
              <div
                className={`inline-flex items-center justify-center w-12 h-12 rounded-xl mb-3 ${
                  darkMode ? "bg-gray-800" : "bg-orange-50"
                }`}
              >
                <feature.icon className={`w-6 h-6 ${feature.color}`} />
              </div>
              <h4
                className={`font-semibold mb-2 ${
                  darkMode ? "text-white" : "text-gray-900"
                }`}
              >
                {feature.title}
              </h4>
              <p
                className={`text-sm ${
                  darkMode ? "text-gray-400" : "text-gray-600"
                }`}
              >
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom Bar */}
        <motion.div
          className={`py-6 border-t flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0 transition-colors ${
            darkMode ? "border-gray-700" : "border-gray-200"
          }`}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.5,
            type: "spring",
            stiffness: 100,
            damping: 15,
          }}
          viewport={{ once: true }}
        >
          <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-6">
            <div
              className={`text-sm transition-colors ${
                darkMode ? "text-gray-400" : "text-gray-500"
              }`}
            >
              © {currentYear} Nasta. Connecting food lovers with amazing
              restaurants.
            </div>
            <div className="flex items-center space-x-4 text-xs">
              <span
                className={`${darkMode ? "text-gray-500" : "text-gray-400"}`}
              >
                Made with ❤️ for food lovers
              </span>
            </div>
          </div>

          {/* Back to Top Button */}
          <motion.button
            onClick={scrollToTop}
            className={`flex items-center space-x-2 transition-colors duration-200 group ${
              darkMode
                ? "text-gray-400 hover:text-orange-400"
                : "text-gray-600 hover:text-orange-600"
            }`}
            whileHover={hoverScale}
            whileTap={tapScale}
          >
            <span className="text-sm">Back to top</span>
            <motion.div
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 group-hover:shadow-md ${
                darkMode
                  ? "bg-gray-800 hover:bg-orange-900/30"
                  : "bg-gray-100 hover:bg-orange-100"
              }`}
              whileHover={hoverScale}
            >
              <FiArrowUp
                className={`w-4 h-4 ${
                  darkMode ? "text-gray-400" : "text-gray-600"
                }`}
              />
            </motion.div>
          </motion.button>
        </motion.div>
      </div>
    </footer>
  );
}

export default FootersLayouts;
