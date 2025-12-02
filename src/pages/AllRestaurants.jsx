// AllRestaurants.jsx
import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router";
import { motion } from "framer-motion";
import { getAllDocuments, queryDocuments } from "../firebase/firestoreDb";
import FilterModal from "../components/Features/AllRestaurants/FilterModal";
import LoadingState from "../components/Features/AllRestaurants/LoadingState";
import RestaurantGrid from "../components/Features/AllRestaurants/RestaurantGrid";
import EmptyState from "../components/Features/AllRestaurants/EmptyState";
import SearchHeader from "../components/Features/AllRestaurants/SearchHeader";

function AllRestaurants() {
  const { darkMode } = useOutletContext();
  const [restaurants, setRestaurants] = useState([]);
  const [filteredRestaurants, setFilteredRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState("All");
  const [priceRange, setPriceRange] = useState("All");
  const [sortBy, setSortBy] = useState("name");
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [favorites, setFavorites] = useState(new Set());

  // Fetch restaurants from Firebase
  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log("Starting to fetch restaurants...");

        let restaurantsData = await getAllDocuments("restaurants");
        console.log("Raw restaurants data:", restaurantsData);

        // Filter active restaurants client-side
        restaurantsData = restaurantsData.filter(
          (restaurant) => restaurant.status === "active"
        );

        // Sort by name client-side
        restaurantsData.sort((a, b) =>
          (a.name || "").localeCompare(b.name || "")
        );

        console.log("Processed restaurants:", restaurantsData);
        setRestaurants(restaurantsData);
        setFilteredRestaurants(restaurantsData);
      } catch (err) {
        console.error("Error fetching restaurants:", err);
        try {
          console.log("Trying fallback query...");
          const result = await queryDocuments("restaurants", {
            orderBy: [["name", "asc"]],
            limit: 50,
          });

          const activeRestaurants = result.documents.filter(
            (restaurant) => restaurant.status === "active"
          );

          setRestaurants(activeRestaurants);
          setFilteredRestaurants(activeRestaurants);
        } catch (fallbackError) {
          console.error("Fallback also failed:", fallbackError);
          setError("Failed to load restaurants. Please try again later.");
          setRestaurants([]);
          setFilteredRestaurants([]);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, []);

  // Filter and sort restaurants
  useEffect(() => {
    let filtered = [...restaurants];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (restaurant) =>
          restaurant.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          restaurant.cuisineType
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          restaurant.description
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          restaurant.address?.city
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          (restaurant.searchKeywords &&
            restaurant.searchKeywords.some((keyword) =>
              keyword.toLowerCase().includes(searchTerm.toLowerCase())
            ))
      );
    }

    // Cuisine filter
    if (selectedCuisine !== "All") {
      filtered = filtered.filter((restaurant) =>
        restaurant.cuisineType?.includes(selectedCuisine)
      );
    }

    // Price range filter
    if (priceRange !== "All") {
      filtered = filtered.filter(
        (restaurant) => restaurant.priceRange === priceRange
      );
    }

    // Sort
    switch (sortBy) {
      case "rating":
        filtered.sort(
          (a, b) => (b.averageRating || 0) - (a.averageRating || 0)
        );
        break;
      case "priceLow":
        filtered.sort((a, b) => {
          const priceOrder = { Budget: 1, Moderate: 2, Expensive: 3 };
          return (
            (priceOrder[a.priceRange] || 0) - (priceOrder[b.priceRange] || 0)
          );
        });
        break;
      case "priceHigh":
        filtered.sort((a, b) => {
          const priceOrder = { Budget: 1, Moderate: 2, Expensive: 3 };
          return (
            (priceOrder[b.priceRange] || 0) - (priceOrder[a.priceRange] || 0)
          );
        });
        break;
      default:
        filtered.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    }

    setFilteredRestaurants(filtered);
  }, [searchTerm, selectedCuisine, priceRange, sortBy, restaurants]);

  const toggleFavorite = (restaurantId) => {
    setFavorites((prev) => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(restaurantId)) {
        newFavorites.delete(restaurantId);
      } else {
        newFavorites.add(restaurantId);
      }
      return newFavorites;
    });
  };

  if (loading) {
    return <LoadingState darkMode={darkMode} />;
  }

  return (
    <div
      className={`min-h-screen ${
        darkMode ? "bg-gray-900" : "bg-gray-50"
      } py-8`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Search and Filter Header */}
        <SearchHeader
          darkMode={darkMode}
          resultsCount={filteredRestaurants.length}
          onFilterClick={() => setShowFilterModal(true)}
          error={error}
        />

        {/* Filter Modal */}
        <FilterModal
          darkMode={darkMode}
          isOpen={showFilterModal}
          onClose={() => setShowFilterModal(false)}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          priceRange={priceRange}
          onPriceRangeChange={setPriceRange}
        />

        {/* Restaurant Grid */}
        <RestaurantGrid
          darkMode={darkMode}
          restaurants={filteredRestaurants}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
        />

        {/* Empty State */}
        {filteredRestaurants.length === 0 && !loading && (
          <EmptyState
            darkMode={darkMode}
            hasRestaurants={restaurants.length > 0}
          />
        )}
      </div>
    </div>
  );
}

export default AllRestaurants;
