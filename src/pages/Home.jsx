import React from "react";
import { useOutletContext } from "react-router";
import { motion } from "framer-motion";
import {
  FiSearch,
  FiMapPin,
  FiStar,
  FiHeart,
  FiClock,
  FiArrowRight,
  FiUsers,
  FiAward,
  FiShield,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";

function Home() {
  const { darkMode } = useOutletContext();
  const navigate = useNavigate();

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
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
        damping: 12,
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

  // Featured restaurants data (would typically come from your API)
  const featuredRestaurants = [
    {
      id: 1,
      name: "Spice Garden",
      cuisine: "Indian",
      rating: 4.8,
      deliveryTime: "25-35 min",
      priceRange: "Moderate",
      image:
        "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop",
      isNew: true,
    },
    {
      id: 2,
      name: "Pasta Paradise",
      cuisine: "Italian",
      rating: 4.6,
      deliveryTime: "20-30 min",
      priceRange: "Budget",
      image:
        "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop",
      isPopular: true,
    },
    {
      id: 3,
      name: "Sushi Master",
      cuisine: "Japanese",
      rating: 4.9,
      deliveryTime: "30-40 min",
      priceRange: "Expensive",
      image:
        "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=300&fit=crop",
      featured: true,
    },
  ];

  const features = [
    {
      icon: FiSearch,
      title: "Easy Discovery",
      description:
        "Find the perfect restaurant with our advanced search and filters",
    },
    {
      icon: FiStar,
      title: "Verified Reviews",
      description: "Read authentic reviews from real customers",
    },
    {
      icon: FiClock,
      title: "Real-time Updates",
      description: "Live menu updates and order tracking",
    },
    {
      icon: FiShield,
      title: "Secure Booking",
      description: "Safe and reliable reservation system",
    },
  ];

  const stats = [
    { number: "500+", label: "Restaurants" },
    { number: "10K+", label: "Happy Customers" },
    { number: "50+", label: "Cities" },
    { number: "4.8", label: "Average Rating" },
  ];

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        darkMode ? "bg-gray-900" : "bg-gray-50"
      }`}>
      {/* Hero Section */}
      <section
        className={`relative overflow-hidden ${
          darkMode ? "bg-gray-800" : "bg-white"
        }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Hero Content */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="text-center lg:text-left">
              <motion.h1
                variants={itemVariants}
                className={`text-4xl md:text-6xl font-bold mb-6 ${
                  darkMode ? "text-white" : "text-gray-900"
                }`}>
                Discover Your Next
                <span className="block bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                  Favorite Meal
                </span>
              </motion.h1>

              <motion.p
                variants={itemVariants}
                className={`text-lg md:text-xl mb-8 max-w-2xl ${
                  darkMode ? "text-gray-300" : "text-gray-600"
                }`}>
                Explore hundreds of local restaurants, read authentic reviews,
                and order your favorite dishes with just a few taps.
              </motion.p>

              <motion.div
                variants={itemVariants}
                className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <motion.button
                  onClick={() => navigate("/restaurants")}
                  className="px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center space-x-2"
                  whileHover={{
                    scale: 1.05,
                    boxShadow: "0px 8px 25px rgba(249, 115, 22, 0.4)",
                  }}
                  whileTap={tapScale}>
                  <span>Explore Restaurants</span>
                  <FiArrowRight className="w-5 h-5" />
                </motion.button>

                <motion.button
                  onClick={() => navigate("/add-restaurant")}
                  className={`px-8 py-4 rounded-xl font-semibold border-2 transition-all duration-300 ${
                    darkMode
                      ? "border-gray-600 text-gray-300 hover:border-orange-500 hover:text-orange-400"
                      : "border-gray-300 text-gray-700 hover:border-orange-500 hover:text-orange-600"
                  }`}
                  whileHover={hoverScale}
                  whileTap={tapScale}>
                  Add Your Restaurant
                </motion.button>
              </motion.div>
            </motion.div>

            {/* Hero Image/Graphics */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="relative">
              <div className="grid grid-cols-2 gap-4">
                {featuredRestaurants.map((restaurant, index) => (
                  <motion.div
                    key={restaurant.id}
                    className={`rounded-2xl p-4 shadow-lg ${
                      darkMode ? "bg-gray-700" : "bg-white"
                    }`}
                    whileHover={hoverScale}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.2 }}>
                    <div className="w-full h-32 bg-gradient-to-br from-orange-400 to-red-400 rounded-xl mb-3 flex items-center justify-center">
                      <FiMapPin className="w-8 h-8 text-white" />
                    </div>
                    <h3
                      className={`font-semibold mb-1 ${
                        darkMode ? "text-white" : "text-gray-900"
                      }`}>
                      {restaurant.name}
                    </h3>
                    <p
                      className={`text-sm mb-2 ${
                        darkMode ? "text-gray-400" : "text-gray-500"
                      }`}>
                      {restaurant.cuisine}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1">
                        <FiStar className="w-4 h-4 text-yellow-400" />
                        <span
                          className={`text-sm ${
                            darkMode ? "text-gray-300" : "text-gray-700"
                          }`}>
                          {restaurant.rating}
                        </span>
                      </div>
                      {restaurant.isNew && (
                        <span className="text-xs bg-green-500 text-white px-2 py-1 rounded-full">
                          New
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className={`py-16 ${darkMode ? "bg-gray-800" : "bg-white"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={containerVariants}>
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                className="text-center"
                variants={itemVariants}>
                <div
                  className={`text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent ${
                    darkMode ? "text-white" : "text-gray-900"
                  }`}>
                  {stat.number}
                </div>
                <div
                  className={`text-sm font-medium ${
                    darkMode ? "text-gray-400" : "text-gray-600"
                  }`}>
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className={`py-20 ${darkMode ? "bg-gray-900" : "bg-gray-50"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}>
            <h2
              className={`text-3xl md:text-4xl font-bold mb-4 ${
                darkMode ? "text-white" : "text-gray-900"
              }`}>
              Why Choose Nasta?
            </h2>
            <p
              className={`text-lg max-w-2xl mx-auto ${
                darkMode ? "text-gray-400" : "text-gray-600"
              }`}>
              We're committed to making your dining experience exceptional,
              whether you're exploring new restaurants or managing your own.
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}>
            {features.map((feature, index) => (
              <motion.div
                key={index}
                className={`p-6 rounded-2xl text-center ${
                  darkMode ? "bg-gray-800" : "bg-white"
                } shadow-lg hover:shadow-xl transition-all duration-300`}
                variants={itemVariants}
                whileHover={{
                  scale: 1.05,
                  y: -5,
                }}>
                <div
                  className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 ${
                    darkMode ? "bg-gray-700" : "bg-orange-50"
                  }`}>
                  <feature.icon className="w-8 h-8 text-orange-500" />
                </div>
                <h3
                  className={`text-xl font-semibold mb-3 ${
                    darkMode ? "text-white" : "text-gray-900"
                  }`}>
                  {feature.title}
                </h3>
                <p
                  className={`${darkMode ? "text-gray-400" : "text-gray-600"}`}>
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={`py-20 ${darkMode ? "bg-gray-800" : "bg-white"}`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}>
            <h2
              className={`text-3xl md:text-4xl font-bold mb-6 ${
                darkMode ? "text-white" : "text-gray-900"
              }`}>
              Ready to Explore?
            </h2>
            <p
              className={`text-lg mb-8 max-w-2xl mx-auto ${
                darkMode ? "text-gray-300" : "text-gray-600"
              }`}>
              Join thousands of food lovers discovering amazing restaurants and
              creating unforgettable dining experiences.
            </p>
            <motion.button
              onClick={() => navigate("/restaurants")}
              className="px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 inline-flex items-center space-x-2"
              whileHover={{
                scale: 1.05,
                boxShadow: "0px 8px 25px rgba(249, 115, 22, 0.4)",
              }}
              whileTap={tapScale}>
              <span>Start Exploring Now</span>
              <FiArrowRight className="w-5 h-5" />
            </motion.button>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

export default Home;
