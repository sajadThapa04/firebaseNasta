import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiChevronDown } from "react-icons/fi";
import { BiSolidFoodMenu } from "react-icons/bi";

function MenuSection({ restaurant, darkMode }) {
  const [selectedImage, setSelectedImage] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState(() => {
    // Initialize all categories as expanded by default
    const initial = {};
    if (restaurant.menuItems) {
      const categories = [
        ...new Set(
          restaurant.menuItems.map((item) => item.category || "Uncategorized")
        ),
      ];
      categories.forEach((category) => {
        initial[category] = true;
      });
    }
    return initial;
  });

  const toggleCategory = (category) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const groupMenuItemsByCategory = (menuItems) => {
    if (!menuItems) return {};
    return menuItems.reduce((groups, item) => {
      const category = item.category || "Uncategorized";
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(item);
      return groups;
    }, {});
  };

  const menuByCategory = groupMenuItemsByCategory(restaurant.menuItems);

  const openImagePreview = (imageUrl, itemName) => {
    setSelectedImage({ url: imageUrl, name: itemName });
  };

  const closeImagePreview = () => {
    setSelectedImage(null);
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      closeImagePreview();
    }
  };

  React.useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        closeImagePreview();
      }
    };

    if (selectedImage) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [selectedImage]);

  if (!restaurant.menuItems || restaurant.menuItems.length === 0) {
    return null;
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
        className={`rounded-2xl shadow-lg p-6 ${
          darkMode ? "bg-gray-800" : "bg-white"
        }`}>
        <div className="flex items-center space-x-2 mb-6">
          <BiSolidFoodMenu
            className={`w-6 h-6 ${
              darkMode ? "text-orange-400" : "text-orange-500"
            }`}
          />
          <h3
            className={`text-xl font-semibold ${
              darkMode ? "text-white" : "text-gray-900"
            }`}>
            Menu
          </h3>
        </div>

        <div className="space-y-4">
          {Object.entries(menuByCategory).map(([category, items]) => {
            const isExpanded = expandedCategories[category];

            return (
              <div
                key={category}
                className={`rounded-lg ${
                  darkMode ? "bg-gray-750" : "bg-gray-50"
                }`}>
                {/* Category Header - Clickable */}
                <motion.div
                  className={`flex items-center justify-between p-4 cursor-pointer rounded-lg ${
                    darkMode ? "hover:bg-gray-700" : "hover:bg-gray-100"
                  } transition-colors duration-200`}
                  onClick={() => toggleCategory(category)}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}>
                  <h4
                    className={`text-lg font-semibold ${
                      darkMode ? "text-white" : "text-gray-900"
                    }`}>
                    {category}
                  </h4>
                  <motion.div
                    animate={{ rotate: isExpanded ? 0 : -90 }}
                    transition={{ duration: 0.2 }}>
                    <FiChevronDown
                      className={`w-5 h-5 ${
                        darkMode ? "text-gray-400" : "text-gray-500"
                      }`}
                    />
                  </motion.div>
                </motion.div>

                {/* Category Items - Simplified animation */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden">
                      <div className="p-4 pt-2 space-y-4">
                        {items.map((item, index) => (
                          <motion.div
                            key={item.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className={`flex items-start space-x-4 p-4 rounded-lg ${
                              darkMode
                                ? "bg-gray-800 hover:bg-gray-700"
                                : "bg-white hover:bg-gray-50"
                            } transition-colors duration-200`}>
                            {item.image && (
                              <div className="flex-shrink-0">
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-24 h-24 rounded-lg object-cover cursor-pointer transition-transform duration-200 hover:scale-105"
                                  onClick={() =>
                                    openImagePreview(item.image, item.name)
                                  }
                                />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <h5
                                className={`font-semibold ${
                                  darkMode ? "text-white" : "text-gray-900"
                                } mb-2 text-lg`}>
                                {item.name}
                              </h5>
                              {item.description && (
                                <p
                                  className={`text-sm ${
                                    darkMode ? "text-gray-400" : "text-gray-600"
                                  } mb-3`}>
                                  {item.description}
                                </p>
                              )}
                              <div
                                className={`text-xl font-bold ${
                                  darkMode
                                    ? "text-orange-400"
                                    : "text-orange-500"
                                }`}>
                                NPR {item.price}
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Image Preview Modal */}
      {selectedImage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4"
          onClick={handleBackdropClick}>
          <div className="relative max-w-5xl max-h-full">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", damping: 25 }}
              className="relative">
              <button
                onClick={closeImagePreview}
                className={`absolute -top-3 -right-3 z-10 p-2 rounded-full ${
                  darkMode
                    ? "bg-gray-700 hover:bg-gray-600"
                    : "bg-gray-300 hover:bg-gray-400"
                } transition-colors duration-200 shadow-lg`}>
                <FiX className="w-5 h-5 text-white" />
              </button>

              <img
                src={selectedImage.url}
                alt={selectedImage.name}
                className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
              />

              <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-4 rounded-b-lg">
                <p className="text-center font-medium text-lg">
                  {selectedImage.name}
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </>
  );
}

export default MenuSection;
