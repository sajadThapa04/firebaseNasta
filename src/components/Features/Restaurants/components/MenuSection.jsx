// components/AddRestaurantSections/MenuSection.jsx
import React, { useState } from "react";
import { FiPlus, FiX, FiImage, FiDollarSign } from "react-icons/fi";
import { Button } from "../../../Ui";
import { motion } from "framer-motion";
const MenuSection = ({ darkMode, watch, setValue }) => {
  const [menuItems, setMenuItems] = useState(watch("menuItems") || []);
  const [newItem, setNewItem] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image: null,
    imagePreview: null,
  });

  const categories = [
    "Appetizers",
    "Main Course",
    "Desserts",
    "Beverages",
    "Sides",
    "Specials",
  ];

  const handleAddItem = () => {
    if (newItem.name && newItem.price && newItem.category) {
      const item = {
        id: Date.now().toString(),
        name: newItem.name,
        description: newItem.description,
        price: parseFloat(newItem.price),
        category: newItem.category,
        image: newItem.image,
        imagePreview: newItem.imagePreview,
      };

      const updatedItems = [...menuItems, item];
      setMenuItems(updatedItems);
      setValue("menuItems", updatedItems);

      // Reset form
      setNewItem({
        name: "",
        description: "",
        price: "",
        category: "",
        image: null,
        imagePreview: null,
      });
    }
  };

  const handleRemoveItem = (id) => {
    const updatedItems = menuItems.filter((item) => item.id !== id);
    setMenuItems(updatedItems);
    setValue("menuItems", updatedItems);
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setNewItem((prev) => ({
          ...prev,
          image: file,
          imagePreview: e.target.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setNewItem((prev) => ({
      ...prev,
      image: null,
      imagePreview: null,
    }));
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}>
      <h2
        className={`text-xl font-semibold mb-6 ${
          darkMode ? "text-white" : "text-gray-900"
        }`}>
        Menu Items
      </h2>

      <div className="space-y-6">
        {/* Add New Item Form */}
        <div
          className={`p-4 rounded-lg ${
            darkMode ? "bg-gray-700" : "bg-gray-50"
          }`}>
          <h3
            className={`text-lg font-medium mb-4 ${
              darkMode ? "text-white" : "text-gray-900"
            }`}>
            Add Menu Item
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Item Name */}
            <div>
              <label
                className={`block text-sm font-medium mb-2 ${
                  darkMode ? "text-gray-300" : "text-gray-700"
                }`}>
                Item Name *
              </label>
              <input
                type="text"
                value={newItem.name}
                onChange={(e) =>
                  setNewItem((prev) => ({ ...prev, name: e.target.value }))
                }
                className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                  darkMode
                    ? "bg-gray-600 border-gray-500 text-white placeholder-gray-400 focus:ring-orange-500 focus:border-orange-500"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-orange-500 focus:border-orange-500"
                }`}
                placeholder="e.g., Momo, Pizza, Burger"
              />
            </div>

            {/* Category */}
            <div>
              <label
                className={`block text-sm font-medium mb-2 ${
                  darkMode ? "text-gray-300" : "text-gray-700"
                }`}>
                Category *
              </label>
              <select
                value={newItem.category}
                onChange={(e) =>
                  setNewItem((prev) => ({ ...prev, category: e.target.value }))
                }
                className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                  darkMode
                    ? "bg-gray-600 border-gray-500 text-white focus:ring-orange-500 focus:border-orange-500"
                    : "bg-white border-gray-300 text-gray-900 focus:ring-orange-500 focus:border-orange-500"
                }`}>
                <option value="">Select Category</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Price */}
            <div>
              <label
                className={`block text-sm font-medium mb-2 ${
                  darkMode ? "text-gray-300" : "text-gray-700"
                }`}>
                Price (NPR) *
              </label>
              <div className="relative">
                <FiDollarSign
                  className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                    darkMode ? "text-gray-400" : "text-gray-500"
                  }`}
                />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={newItem.price}
                  onChange={(e) =>
                    setNewItem((prev) => ({ ...prev, price: e.target.value }))
                  }
                  className={`w-full pl-10 pr-3 py-2 rounded-lg border transition-colors ${
                    darkMode
                      ? "bg-gray-600 border-gray-500 text-white placeholder-gray-400 focus:ring-orange-500 focus:border-orange-500"
                      : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-orange-500 focus:border-orange-500"
                  }`}
                  placeholder="0.00"
                />
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label
                className={`block text-sm font-medium mb-2 ${
                  darkMode ? "text-gray-300" : "text-gray-700"
                }`}>
                Item Image
              </label>
              {newItem.imagePreview ? (
                <div className="relative">
                  <img
                    src={newItem.imagePreview}
                    alt="Preview"
                    className="w-20 h-20 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1">
                    <FiX className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <label
                  className={`cursor-pointer flex items-center justify-center border-2 border-dashed rounded-lg p-4 text-center transition-colors ${
                    darkMode
                      ? "border-gray-600 hover:border-gray-500"
                      : "border-gray-300 hover:border-gray-400"
                  }`}>
                  <FiImage
                    className={`w-6 h-6 ${
                      darkMode ? "text-gray-400" : "text-gray-500"
                    }`}
                  />
                  <span className="ml-2 text-sm">Upload Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label
                className={`block text-sm font-medium mb-2 ${
                  darkMode ? "text-gray-300" : "text-gray-700"
                }`}>
                Description
              </label>
              <textarea
                value={newItem.description}
                onChange={(e) =>
                  setNewItem((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                rows={2}
                className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                  darkMode
                    ? "bg-gray-600 border-gray-500 text-white placeholder-gray-400 focus:ring-orange-500 focus:border-orange-500"
                    : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-orange-500 focus:border-orange-500"
                }`}
                placeholder="Describe this menu item..."
              />
            </div>
          </div>

          <Button
            type="button"
            onClick={handleAddItem}
            disabled={!newItem.name || !newItem.price || !newItem.category}
            className="mt-4">
            <FiPlus className="w-4 h-4 mr-2" />
            Add to Menu
          </Button>
        </div>

        {/* Menu Items List */}
        <div>
          <h3
            className={`text-lg font-medium mb-4 ${
              darkMode ? "text-white" : "text-gray-900"
            }`}>
            Menu Items ({menuItems.length})
          </h3>

          {menuItems.length === 0 ? (
            <p
              className={`text-center py-8 ${
                darkMode ? "text-gray-400" : "text-gray-500"
              }`}>
              No menu items added yet
            </p>
          ) : (
            <div className="space-y-3">
              {menuItems.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    darkMode
                      ? "bg-gray-700 border-gray-600"
                      : "bg-white border-gray-200"
                  }`}>
                  <div className="flex items-center space-x-4">
                    {item.imagePreview && (
                      <img
                        src={item.imagePreview}
                        alt={item.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                    )}
                    <div>
                      <h4
                        className={`font-medium ${
                          darkMode ? "text-white" : "text-gray-900"
                        }`}>
                        {item.name}
                      </h4>
                      <p
                        className={`text-sm ${
                          darkMode ? "text-gray-400" : "text-gray-600"
                        }`}>
                        {item.category} • NPR {item.price}
                      </p>
                      {item.description && (
                        <p
                          className={`text-sm mt-1 ${
                            darkMode ? "text-gray-400" : "text-gray-600"
                          }`}>
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    className={`p-2 rounded-full transition-colors ${
                      darkMode
                        ? "text-red-400 hover:bg-red-900/20"
                        : "text-red-600 hover:bg-red-50"
                    }`}>
                    <FiX className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
};

export default MenuSection;
