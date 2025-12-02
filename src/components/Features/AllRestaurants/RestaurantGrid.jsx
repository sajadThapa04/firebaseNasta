// components/RestaurantGrid.jsx
import React from "react";
import { motion } from "framer-motion";
import RestaurantCard from "./RestaurantCard";

const RestaurantGrid = ({
  darkMode,
  restaurants,
  favorites,
  onToggleFavorite,
}) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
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
        stiffness: 300,
        damping: 24,
      },
    },
  };

  return (
    <motion.div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible">
      {restaurants.map((restaurant) => (
        <motion.div key={restaurant.id} variants={itemVariants}>
          <RestaurantCard
            restaurant={restaurant}
            darkMode={darkMode}
            isFavorite={favorites.has(restaurant.id)}
            onToggleFavorite={onToggleFavorite}
          />
        </motion.div>
      ))}
    </motion.div>
  );
};

export default RestaurantGrid;
