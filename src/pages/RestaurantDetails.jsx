import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useOutletContext } from "react-router";
import { motion } from "framer-motion";
import { FiArrowLeft } from "react-icons/fi";

import { getDocument } from "../firebase/firestoreDb";
import LoadingState from "../components/Features/AllRestaurants/LoadingState";
import ErrorState from "../components/Features/RestaurantDetails/ErrorState";
import ImageGallery from "../components/Features/RestaurantDetails/ImageGallery";
import RestaurantHeader from "../components/Features/RestaurantDetails/RestaurantHeader";
import CuisineFeatures from "../components/Features/RestaurantDetails/CuisineFeatures";
import MenuSection from "../components/Features/RestaurantDetails/MenuSection";
import ContactInfo from "../components/Features/RestaurantDetails/ContactInfo";
import OperatingHours from "../components/Features/RestaurantDetails/OperatingHours";
import LocationInfo from "../components/Features/RestaurantDetails/LocationInfo";

function RestaurantDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { darkMode } = useOutletContext();
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const fetchRestaurant = async () => {
      try {
        setLoading(true);
        const restaurantData = await getDocument("restaurants", id);
        if (restaurantData) {
          setRestaurant(restaurantData);
        } else {
          setError("Restaurant not found");
        }
      } catch (err) {
        console.error("Error fetching restaurant:", err);
        setError("Failed to load restaurant details");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchRestaurant();
    }
  }, [id]);

  if (loading) {
    return <LoadingState darkMode={darkMode} />;
  }

  if (error || !restaurant) {
    return <ErrorState error={error} darkMode={darkMode} navigate={navigate} />;
  }

  return (
    <div
      className={`min-h-screen ${
        darkMode ? "bg-gray-900" : "bg-gray-50"
      } py-8`}>
      <div className="max-w-6xl mx-auto px-4">
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate("/restaurants")}
          className={`flex items-center space-x-2 mb-6 px-4 py-3 rounded-lg transition-colors ${
            darkMode
              ? "bg-gray-800 hover:bg-gray-700 text-gray-300"
              : "bg-white hover:bg-gray-100 text-gray-600 shadow-md"
          }`}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}>
          <FiArrowLeft className="w-4 h-4" />
          <span className="font-medium">Back to Restaurants</span>
        </motion.button>

        {/* Image Gallery */}
        <ImageGallery restaurant={restaurant} darkMode={darkMode} />

        {/* Restaurant Header */}
        <RestaurantHeader
          restaurant={restaurant}
          darkMode={darkMode}
          isFavorite={isFavorite}
          setIsFavorite={setIsFavorite}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Cuisine & Features */}
            <CuisineFeatures restaurant={restaurant} darkMode={darkMode} />

            {/* Menu Section */}
            <MenuSection restaurant={restaurant} darkMode={darkMode} />
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            <ContactInfo restaurant={restaurant} darkMode={darkMode} />

            <OperatingHours restaurant={restaurant} darkMode={darkMode} />

            <LocationInfo restaurant={restaurant} darkMode={darkMode} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default RestaurantDetails;
